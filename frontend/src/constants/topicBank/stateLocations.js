/**
 * Fallback locations by Nigerian state / FCT.
 * Used when an institution has no direct UNIVERSITY_LOCATIONS entry.
 */

export const STATE_LOCATIONS = {
  "Abia": {
    lgas: ["Aba North","Aba South","Umuahia North","Umuahia South","Ohafia"],
    institutions: ["Federal Medical Centre Umuahia","Abia State Ministry of Education","Ariaria International Market","Government College Umuahia"],
  },
  "Adamawa": {
    lgas: ["Yola North","Yola South","Mubi North","Mubi South","Numan"],
    institutions: ["Federal Medical Centre Yola","Adamawa State Ministry of Health","Jimeta Modern Market","Government Secondary School Yola"],
  },
  "Akwa Ibom": {
    lgas: ["Uyo","Eket","Ikot Ekpene","Oron","Abak"],
    institutions: ["University of Uyo Teaching Hospital","Akwa Ibom State Ministry of Education","Itam Market Uyo","Community Secondary School Eket"],
  },
  "Anambra": {
    lgas: ["Awka South","Awka North","Onitsha North","Onitsha South","Nnewi North"],
    institutions: ["NAUTH Nnewi","Anambra State Ministry of Education","Onitsha Main Market","Igwebuike Grammar School Awka"],
  },
  "Bauchi": {
    lgas: ["Bauchi","Alkaleri","Tafawa Balewa","Dass","Toro"],
    institutions: ["Abubakar Tafawa Balewa University Teaching Hospital","Bauchi State Ministry of Health","Wunti Market","Government College Bauchi"],
  },
  "Bayelsa": {
    lgas: ["Yenagoa","Southern Ijaw","Sagbama","Kolokuma/Opokuma","Brass"],
    institutions: ["Federal Medical Centre Yenagoa","Bayelsa State Ministry of Education","Swali Market","Community Secondary School Amassoma"],
  },
  "Benue": {
    lgas: ["Makurdi","Gboko","Otukpo","Katsina-Ala","Buruku"],
    institutions: ["Benue State University Teaching Hospital","Benue State Ministry of Agriculture","Wurukum Market Makurdi","Government College Makurdi"],
  },
  "Borno": {
    lgas: ["Maiduguri","Jere","Konduga","Biu","Askira/Uba"],
    institutions: ["University of Maiduguri Teaching Hospital","Borno State Ministry of Education","Monday Market Maiduguri","Government College Maiduguri"],
  },
  "Cross River": {
    lgas: ["Calabar Municipal","Calabar South","Akpabuyo","Odukpani","Ikom"],
    institutions: ["University of Calabar Teaching Hospital","Cross River State Ministry of Education","Watt Market Calabar","Hope Waddell Training Institution"],
  },
  "Delta": {
    lgas: ["Uvwie","Warri South","Warri South-West","Sapele","Ethiope East"],
    institutions: ["Delta State University Teaching Hospital Oghara","Delta State Ministry of Education","Effurun Market","Government College Ughelli"],
  },
  "Ebonyi": {
    lgas: ["Abakaliki","Ebonyi","Izzi","Afikpo North","Ohaukwu"],
    institutions: ["Alex Ekwueme Federal University Teaching Hospital","Ebonyi State Ministry of Health","Abakaliki International Market","Government Secondary School Abakaliki"],
  },
  "Edo": {
    lgas: ["Oredo","Egor","Ikpoba-Okha","Ovia North-East","Ovia South-West"],
    institutions: ["University of Benin Teaching Hospital","Edo State Ministry of Education","Oba Market Benin","Edo College Benin City"],
  },
  "Ekiti": {
    lgas: ["Ado","Ikere","Ijero","Ikole","Oye"],
    institutions: ["Ekiti State University Teaching Hospital","Ekiti State Ministry of Education","Oja Oba Ado-Ekiti","Christ School Ado-Ekiti"],
  },
  "Enugu": {
    lgas: ["Enugu North","Enugu South","Enugu East","Nsukka","Udi"],
    institutions: ["ESUT Teaching Hospital Parklane","Enugu State Ministry of Education","Ogbete Main Market","College of the Immaculate Conception Enugu"],
  },
  "Federal Capital Territory": {
    lgas: ["Abaji","Bwari","Gwagwalada","Kuje","Kwali"],
    institutions: ["National Hospital Abuja","Federal Ministry of Education","Wuse Market","Government Secondary School Garki"],
  },
  "Gombe": {
    lgas: ["Gombe","Akko","Billiri","Kaltungo","Yamaltu/Deba"],
    institutions: ["Federal Teaching Hospital Gombe","Gombe State Ministry of Education","Gombe Main Market","Government Science Secondary School Gombe"],
  },
  "Imo": {
    lgas: ["Owerri Municipal","Owerri North","Owerri West","Orlu","Okigwe"],
    institutions: ["Federal Medical Centre Owerri","Imo State Ministry of Education","Ekeonunwa Market","Government Secondary School Owerri"],
  },
  "Jigawa": {
    lgas: ["Dutse","Hadejia","Kazaure","Ringim","Gumel"],
    institutions: ["Federal Medical Centre Birnin Kudu","Jigawa State Ministry of Education","Dutse Ultra Modern Market","Government Secondary School Dutse"],
  },
  "Kaduna": {
    lgas: ["Kaduna North","Kaduna South","Igabi","Chikun","Zaria"],
    institutions: ["Barau Dikko Teaching Hospital","Kaduna State Ministry of Education","Kaduna Central Market","Barewa College Zaria"],
  },
  "Kano": {
    lgas: ["Kano Municipal","Fagge","Dala","Gwale","Tarauni"],
    institutions: ["Aminu Kano Teaching Hospital","Kano State Ministry of Education","Kurmi Market","Rumfa College Kano"],
  },
  "Katsina": {
    lgas: ["Katsina","Daura","Funtua","Malumfashi","Dutsin-Ma"],
    institutions: ["Federal Medical Centre Katsina","Katsina State Ministry of Education","Katsina Central Market","Government College Katsina"],
  },
  "Kebbi": {
    lgas: ["Birnin Kebbi","Argungu","Yauri","Zuru","Jega"],
    institutions: ["Federal Medical Centre Birnin Kebbi","Kebbi State Ministry of Education","Birnin Kebbi Central Market","Government Secondary School Argungu"],
  },
  "Kogi": {
    lgas: ["Lokoja","Okene","Kabba/Bunu","Dekina","Ankpa"],
    institutions: ["Federal Medical Centre Lokoja","Kogi State Ministry of Education","Lokoja International Market","Government Secondary School Anyigba"],
  },
  "Kwara": {
    lgas: ["Ilorin West","Ilorin East","Ilorin South","Offa","Oyun"],
    institutions: ["University of Ilorin Teaching Hospital","Kwara State Ministry of Education","Oja Oba Ilorin","Government High School Ilorin"],
  },
  "Lagos": {
    lgas: ["Ikeja","Alimosho","Kosofe","Mushin","Oshodi-Isolo"],
    institutions: ["Lagos University Teaching Hospital","Lagos State Ministry of Education","Balogun Market","Kings College Lagos"],
  },
  "Nasarawa": {
    lgas: ["Lafia","Keffi","Karu","Nasarawa","Akwanga"],
    institutions: ["Dalhatu Araf Specialist Hospital Lafia","Nasarawa State Ministry of Education","Lafia Modern Market","Government Secondary School Keffi"],
  },
  "Niger": {
    lgas: ["Chanchaga","Bosso","Suleja","Bida","Kontagora"],
    institutions: ["General Hospital Minna","Niger State Ministry of Education","Minna Central Market","Government Secondary School Bida"],
  },
  "Ogun": {
    lgas: ["Abeokuta South","Abeokuta North","Sagamu","Ijebu Ode","Ijebu North"],
    institutions: ["Federal Medical Centre Abeokuta","Ogun State Ministry of Education","Kuto Market Abeokuta","Baptist Boys High School Abeokuta"],
  },
  "Ondo": {
    lgas: ["Akure South","Akure North","Ondo West","Ondo East","Owo"],
    institutions: ["University of Medical Sciences Teaching Hospital Ondo","Ondo State Ministry of Education","Oja Oba Akure","Aquinas College Akure"],
  },
  "Osun": {
    lgas: ["Osogbo","Olorunda","Ife Central","Ife East","Ilesa West"],
    institutions: ["Obafemi Awolowo University Teaching Hospitals Complex","Osun State Ministry of Education","Oja Oba Osogbo","Oduduwa College Ile-Ife"],
  },
  "Oyo": {
    lgas: ["Ibadan North","Ibadan North-East","Ibadan North-West","Ibadan South-East","Ibadan South-West"],
    institutions: ["University College Hospital Ibadan","Oyo State Ministry of Education","Bodija Market","Government College Ibadan"],
  },
  "Plateau": {
    lgas: ["Jos North","Jos South","Jos East","Barkin Ladi","Mangu"],
    institutions: ["Jos University Teaching Hospital","Plateau State Ministry of Education","Terminus Market Jos","Government College Jos"],
  },
  "Rivers": {
    lgas: ["Port Harcourt","Obio-Akpor","Ikwerre","Eleme","Oyigbo"],
    institutions: ["University of Port Harcourt Teaching Hospital","Rivers State Ministry of Education","Oil Mill Market","Government Secondary School Port Harcourt"],
  },
  "Sokoto": {
    lgas: ["Sokoto North","Sokoto South","Wamakko","Tambuwal","Bodinga"],
    institutions: ["Usmanu Danfodiyo University Teaching Hospital","Sokoto State Ministry of Education","Sokoto Central Market","Nagarta College Sokoto"],
  },
  "Taraba": {
    lgas: ["Jalingo","Wukari","Bali","Takum","Sardauna"],
    institutions: ["Federal Medical Centre Jalingo","Taraba State Ministry of Education","Jalingo Main Market","Government Secondary School Wukari"],
  },
  "Yobe": {
    lgas: ["Damaturu","Potiskum","Bade","Nguru","Geidam"],
    institutions: ["Federal Medical Centre Nguru","Yobe State Ministry of Education","Damaturu Main Market","Government Secondary School Potiskum"],
  },
  "Zamfara": {
    lgas: ["Gusau","Kaura Namoda","Talata Mafara","Anka","Maru"],
    institutions: ["Federal Medical Centre Gusau","Zamfara State Ministry of Education","Gusau Central Market","Government Secondary School Kaura Namoda"],
  },
};

export const stateLocationFor = (state) => STATE_LOCATIONS[state] || null;

