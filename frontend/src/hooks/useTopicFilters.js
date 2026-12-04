import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { TOPIC_INDEX_PATH } from '../constants/projectTopics';
import { departmentsFor, facultiesFor, INSTITUTIONS } from '../constants/topicBank/institutions';
import { generatedTopicPath, placementsFor } from '../constants/generatedTopicPages';
import { slugifyDepartment } from '../constants/departmentPages';
import { readProjectInfoReturn } from '../utils/projectInfoReturn';

export const useTopicFilters = (resolved) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const query = searchParams.toString();
  const { user } = useAuth();
  const names = useMemo(() => INSTITUTIONS.map((item) => item.name), []);
  const [university, setUniversity] = useState(resolved?.university || '');
  const [faculty, setFaculty] = useState(resolved?.faculty || '');
  const [department, setDepartment] = useState(resolved?.department || '');
  const [focus, setFocus] = useState(() => new URLSearchParams(query).get('focus') || '');
  const [formError, setFormError] = useState('');
  const prefilled = useRef(Boolean(resolved));

  useEffect(() => {
    if (!resolved) return;
    setUniversity(resolved.university);
    setFaculty(resolved.faculty);
    setDepartment(resolved.department);
    setFocus(new URLSearchParams(query).get('focus') || '');
    setFormError('');
  }, [resolved, query]);

  useEffect(() => {
    if (resolved || prefilled.current) return;
    const draft = readProjectInfoReturn();
    const fromDraft = draft?.active ? draft.form : null;
    if (!fromDraft && !user) return;

    const choose = (primary, fallback, options) => {
      if (primary && options.includes(primary)) return primary;
      if (fallback && options.includes(fallback)) return fallback;
      return '';
    };

    const nextUniversity = choose(fromDraft?.university, user?.university, names);
    const nextFaculties = nextUniversity ? facultiesFor(nextUniversity) : [];
    const nextFaculty = choose(fromDraft?.faculty, user?.faculty, nextFaculties);
    const nextDepartments = nextUniversity && nextFaculty ? departmentsFor(nextUniversity, nextFaculty) : [];
    const nextDepartment = choose(fromDraft?.department, user?.department, nextDepartments);
    if (nextUniversity) setUniversity(nextUniversity);
    if (nextFaculty) setFaculty(nextFaculty);
    if (nextDepartment) setDepartment(nextDepartment);
    if (user || nextUniversity) prefilled.current = true;
  }, [resolved, user, names]);

  const go = (selection, set = 0) => {
    const matches = placementsFor(selection.university, slugifyDepartment(selection.department));
    const placement = matches.find((item) => item.faculty === selection.faculty) || matches[0];
    if (!placement) {
      setFormError('That department is not listed for this university.');
      return;
    }
    navigate(
      generatedTopicPath(selection.university, placement.department, {
        focus: selection.focus,
        set,
        faculty: placement.faculty,
      }),
    );
  };

  const requireSelection = () => {
    if (!university || !faculty || !department) {
      setFormError('Choose your university, faculty and department.');
      return false;
    }
    return true;
  };

  return {
    university,
    faculty,
    department,
    focus,
    formError,
    setFocus,
    onUniversity: (next) => {
      setUniversity(next);
      setFaculty('');
      setDepartment('');
      setFormError('');
      if (resolved) navigate(TOPIC_INDEX_PATH);
    },
    onFaculty: (next) => {
      setFaculty(next);
      setDepartment('');
      setFormError('');
    },
    onDepartment: (next) => {
      setDepartment(next);
      setFormError('');
      if (university && faculty && next) {
        go({ university, faculty, department: next, focus });
      }
    },
    onSubmit: (event) => {
      event.preventDefault();
      if (!requireSelection()) return;
      go({ university, faculty, department, focus });
    },
    onPreset: (preset) => {
      setUniversity(preset.university);
      setFaculty(preset.faculty);
      setDepartment(preset.department);
      setFormError('');
      go({ ...preset, focus });
    },
    onAnotherSet: (batch) => {
      if (!requireSelection()) return;
      go({ university, faculty, department, focus }, batch + 1);
    },
  };
};
