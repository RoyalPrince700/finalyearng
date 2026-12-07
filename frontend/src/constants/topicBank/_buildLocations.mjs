/**
 * One-shot builder: expand UNIVERSITY_LOCATIONS to every INSTITUTIONS entry
 * and write STATE_LOCATIONS for 36 states + FCT.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { INSTITUTIONS } from './institutions.js';
import { UNIVERSITY_LOCATIONS as EXISTING } from './universityLocations.js';
import { STATES } from './locations.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** State → curated local institutions (hospitals, ministries, schools, hubs). */
const STATE_INSTITUTIONS = {
  Abia: ['Federal Medical Centre Umuahia', 'Abia State Ministry of Education', 'Ariaria International Market', 'Government College Umuahia'],
  Adamawa: ['Federal Medical Centre Yola', 'Adamawa State Ministry of Health', 'Jimeta Modern Market', 'Government Secondary School Yola'],
  'Akwa Ibom': ['University of Uyo Teaching Hospital', 'Akwa Ibom State Ministry of Education', 'Itam Market Uyo', 'Community Secondary School Eket'],
  Anambra: ['NAUTH Nnewi', 'Anambra State Ministry of Education', 'Onitsha Main Market', 'Igwebuike Grammar School Awka'],
  Bauchi: ['Abubakar Tafawa Balewa University Teaching Hospital', 'Bauchi State Ministry of Health', 'Wunti Market', 'Government College Bauchi'],
  Bayelsa: ['Federal Medical Centre Yenagoa', 'Bayelsa State Ministry of Education', 'Swali Market', 'Community Secondary School Amassoma'],
  Benue: ['Benue State University Teaching Hospital', 'Benue State Ministry of Agriculture', 'Wurukum Market Makurdi', 'Government College Makurdi'],
  Borno: ['University of Maiduguri Teaching Hospital', 'Borno State Ministry of Education', 'Monday Market Maiduguri', 'Government College Maiduguri'],
  'Cross River': ['University of Calabar Teaching Hospital', 'Cross River State Ministry of Education', 'Watt Market Calabar', 'Hope Waddell Training Institution'],
  Delta: ['Delta State University Teaching Hospital Oghara', 'Delta State Ministry of Education', 'Effurun Market', 'Government College Ughelli'],
  Ebonyi: ['Alex Ekwueme Federal University Teaching Hospital', 'Ebonyi State Ministry of Health', 'Abakaliki International Market', 'Government Secondary School Abakaliki'],
  Edo: ['University of Benin Teaching Hospital', 'Edo State Ministry of Education', 'Oba Market Benin', 'Edo College Benin City'],
  Ekiti: ['Ekiti State University Teaching Hospital', 'Ekiti State Ministry of Education', 'Oja Oba Ado-Ekiti', 'Christ School Ado-Ekiti'],
  Enugu: ['ESUT Teaching Hospital Parklane', 'Enugu State Ministry of Education', 'Ogbete Main Market', 'College of the Immaculate Conception Enugu'],
  'Federal Capital Territory': ['National Hospital Abuja', 'Federal Ministry of Education', 'Wuse Market', 'Government Secondary School Garki'],
  Gombe: ['Federal Teaching Hospital Gombe', 'Gombe State Ministry of Education', 'Gombe Main Market', 'Government Science Secondary School Gombe'],
  Imo: ['Federal Medical Centre Owerri', 'Imo State Ministry of Education', 'Ekeonunwa Market', 'Government Secondary School Owerri'],
  Jigawa: ['Federal Medical Centre Birnin Kudu', 'Jigawa State Ministry of Education', 'Dutse Ultra Modern Market', 'Government Secondary School Dutse'],
  Kaduna: ['Barau Dikko Teaching Hospital', 'Kaduna State Ministry of Education', 'Kaduna Central Market', 'Barewa College Zaria'],
  Kano: ['Aminu Kano Teaching Hospital', 'Kano State Ministry of Education', 'Kurmi Market', 'Rumfa College Kano'],
  Katsina: ['Federal Medical Centre Katsina', 'Katsina State Ministry of Education', 'Katsina Central Market', 'Government College Katsina'],
  Kebbi: ['Federal Medical Centre Birnin Kebbi', 'Kebbi State Ministry of Education', 'Birnin Kebbi Central Market', 'Government Secondary School Argungu'],
  Kogi: ['Federal Medical Centre Lokoja', 'Kogi State Ministry of Education', 'Lokoja International Market', 'Government Secondary School Anyigba'],
  Kwara: ['University of Ilorin Teaching Hospital', 'Kwara State Ministry of Education', 'Oja Oba Ilorin', 'Government High School Ilorin'],
  Lagos: ['Lagos University Teaching Hospital', 'Lagos State Ministry of Education', 'Balogun Market', 'Kings College Lagos'],
  Nasarawa: ['Dalhatu Araf Specialist Hospital Lafia', 'Nasarawa State Ministry of Education', 'Lafia Modern Market', 'Government Secondary School Keffi'],
  Niger: ['General Hospital Minna', 'Niger State Ministry of Education', 'Minna Central Market', 'Government Secondary School Bida'],
  Ogun: ['Federal Medical Centre Abeokuta', 'Ogun State Ministry of Education', 'Kuto Market Abeokuta', 'Baptist Boys High School Abeokuta'],
  Ondo: ['University of Medical Sciences Teaching Hospital Ondo', 'Ondo State Ministry of Education', 'Oja Oba Akure', 'Aquinas College Akure'],
  Osun: ['Obafemi Awolowo University Teaching Hospitals Complex', 'Osun State Ministry of Education', 'Oja Oba Osogbo', 'Oduduwa College Ile-Ife'],
  Oyo: ['University College Hospital Ibadan', 'Oyo State Ministry of Education', 'Bodija Market', 'Government College Ibadan'],
  Plateau: ['Jos University Teaching Hospital', 'Plateau State Ministry of Education', 'Terminus Market Jos', 'Government College Jos'],
  Rivers: ['University of Port Harcourt Teaching Hospital', 'Rivers State Ministry of Education', 'Oil Mill Market', 'Government Secondary School Port Harcourt'],
  Sokoto: ['Usmanu Danfodiyo University Teaching Hospital', 'Sokoto State Ministry of Education', 'Sokoto Central Market', 'Nagarta College Sokoto'],
  Taraba: ['Federal Medical Centre Jalingo', 'Taraba State Ministry of Education', 'Jalingo Main Market', 'Government Secondary School Wukari'],
  Yobe: ['Federal Medical Centre Nguru', 'Yobe State Ministry of Education', 'Damaturu Main Market', 'Government Secondary School Potiskum'],
  Zamfara: ['Federal Medical Centre Gusau', 'Zamfara State Ministry of Education', 'Gusau Central Market', 'Government Secondary School Kaura Namoda'],
};

/** Town / host-city hints → preferred nearby LGAs (when names do not match). */
const TOWN_LGAS = {
  Aba: ['Aba North', 'Aba South', 'Osisioma', 'Obingwa', 'Isiala Ngwa North'],
  Abakaliki: ['Abakaliki', 'Ebonyi', 'Izzi', 'Ohaukwu', 'Ezza North'],
  Abeokuta: ['Abeokuta South', 'Abeokuta North', 'Odeda', 'Obafemi-Owode', 'Ewekoro'],
  Abraka: ['Ethiope East', 'Ethiope West', 'Ughelli North', 'Sapele', 'Okpe'],
  Abuja: ['Municipal Area Council', 'Bwari', 'Gwagwalada', 'Kuje', 'Kwali'],
  'Ado-Ekiti': ['Ado', 'Ikere', 'Ijero', 'Ekiti West', 'Ido-Osi'],
  Agbor: ['Ika South', 'Ika North East', 'Aniocha South', 'Oshimili North', 'Ndokwa West'],
  'Ago-Iwoye': ['Ijebu North', 'Ijebu Ode', 'Ifo', 'Remo North', 'Sagamu'],
  'Akungba-Akoko': ['Akoko South-West', 'Akoko South-East', 'Akoko North-East', 'Owo', 'Ose'],
  Akoka: ['Lagos Mainland', 'Shomolu', 'Kosofe', 'Ikeja', 'Surulere'],
  Akure: ['Akure South', 'Akure North', 'Ifedore', 'Idanre', 'Ondo West'],
  Amassoma: ['Southern Ijaw', 'Yenagoa', 'Kolokuma/Opokuma', 'Sagbama', 'Ekeremor'],
  Anyigba: ['Dekina', 'Ofu', 'Ankpa', 'Omala', 'Bassa'],
  Asaba: ['Oshimili South', 'Oshimili North', 'Aniocha North', 'Aniocha South', 'Ndokwa East'],
  Auchi: ['Etsako West', 'Etsako East', 'Etsako Central', 'Akoko-Edo', 'Owan East'],
  Awka: ['Awka South', 'Awka North', 'Njikoka', 'Dunukofia', 'Anambra East'],
  Ayede: ['Ogbomoso North', 'Ogbomoso South', 'Oriire', 'Surulere', 'Oyo East'],
  Ayobo: ['Alimosho', 'Ifako-Ijaiye', 'Agege', 'Ikeja', 'Ojo'],
  Azare: ['Katagum', 'Itas/Gadau', 'Misau', 'Jama\'are', 'Giade'],
  Bauchi: ['Bauchi', 'Alkaleri', 'Toro', 'Dass', 'Ganjuwa'],
  'Barkin Ladi': ['Barkin Ladi', 'Riyom', 'Jos South', 'Bokkos', 'Mangu'],
  Benin: ['Oredo', 'Egor', 'Ikpoba-Okha', 'Ovia North-East', 'Uhunmwonde'],
  'Benin City': ['Oredo', 'Egor', 'Ikpoba-Okha', 'Ovia North-East', 'Uhunmwonde'],
  Bichi: ['Bichi', 'Bagwai', 'Tsanyawa', 'Kunchi', 'Dawakin Tofa'],
  Bida: ['Bida', 'Lavun', 'Gbako', 'Mokwa', 'Edati'],
  'Birnin Kebbi': ['Birnin Kebbi', 'Aleiro', 'Gwandu', 'Jega', 'Bunza'],
  Biu: ['Biu', 'Hawul', 'Kwaya Kusar', 'Shani', 'Bayo'],
  Bokkos: ['Bokkos', 'Mangu', 'Barkin Ladi', 'Pankshin', 'Riyom'],
  Bonny: ['Bonny', 'Degema', 'Asari-Toru', 'Okrika', 'Port Harcourt'],
  Bori: ['Khana', 'Gokana', 'Tai', 'Oyigbo', 'Eleme'],
  Bwari: ['Bwari', 'Municipal Area Council', 'Gwagwalada', 'Kuje', 'Kwali'],
  Calabar: ['Calabar Municipal', 'Calabar South', 'Akpabuyo', 'Odukpani', 'Bakassi'],
  Damaturu: ['Damaturu', 'Tarmuwa', 'Gujba', 'Fune', 'Nangere'],
  Daura: ['Daura', 'Mai\'Adua', 'Zango', 'Dutsi', 'Sandamu'],
  Dutse: ['Dutse', 'Kiyawa', 'Birnin Kudu', 'Gwaram', 'Jahun'],
  'Dutsin-Ma': ['Dutsin-Ma', 'Safana', 'Kurfi', 'Charanchi', 'Batagarawa'],
  Ede: ['Ede North', 'Ede South', 'Egbedore', 'Ejigbo', 'Osogbo'],
  Effurun: ['Uvwie', 'Warri South', 'Udu', 'Okpe', 'Ughelli North'],
  'Eha-Amufu': ['Isi-Uzo', 'Enugu East', 'Nkanu East', 'Udenu', 'Nsukka'],
  Ekpoma: ['Esan West', 'Esan Central', 'Esan North-East', 'Igueben', 'Ovia North-East'],
  Enugu: ['Enugu North', 'Enugu South', 'Enugu East', 'Nkanu West', 'Udi'],
  Epe: ['Epe', 'Ibeju-Lekki', 'Ikorodu', 'Eti-Osa', 'Kosofe'],
  Gadau: ['Itas/Gadau', 'Katagum', 'Misau', 'Jama\'are', 'Giade'],
  Gashua: ['Bade', 'Jakusko', 'Nguru', 'Karasuwa', 'Yusufari'],
  Gombe: ['Gombe', 'Akko', 'Yamaltu/Deba', 'Kwami', 'Funakaye'],
  Gusau: ['Gusau', 'Tsafe', 'Bungudu', 'Maru', 'Zurmi'],
  Gwagwalada: ['Gwagwalada', 'Kwali', 'Abaji', 'Kuje', 'Municipal Area Council'],
  Hong: ['Hong', 'Mubi North', 'Mubi South', 'Gombi', 'Song'],
  Ibadan: ['Ibadan North', 'Ibadan North-West', 'Ibadan South-West', 'Akinyele', 'Lagelu'],
  'Ibeju-Lekki': ['Ibeju-Lekki', 'Epe', 'Eti-Osa', 'Lagos Island', 'Kosofe'],
  Ibusa: ['Oshimili North', 'Oshimili South', 'Aniocha North', 'Aniocha South', 'Ndokwa East'],
  Idah: ['Idah', 'Ibaji', 'Ofu', 'Igalamela-Odolu', 'Omala'],
  'Igbesa': ['Ado-Odo/Ota', 'Ifo', 'Ewekoro', 'Yewa South', 'Abeokuta South'],
  Ijagun: ['Ijebu Ode', 'Ijebu East', 'Ijebu North', 'Odogbolu', 'Ikenne'],
  Ijanikin: ['Ojo', 'Badagry', 'Amuwo-Odofin', 'Alimosho', 'Ikeja'],
  Ikeja: ['Ikeja', 'Alimosho', 'Oshodi-Isolo', 'Mushin', 'Agege'],
  'Ikeji-Arakeji': ['Oriade', 'Obokun', 'Atakunmosa East', 'Ilesa East', 'Ilesa West'],
  'Ikere-Ekiti': ['Ikere', 'Ado', 'Emure', 'Ekiti South-West', 'Ise/Orun'],
  Ikorodu: ['Ikorodu', 'Kosofe', 'Epe', 'Shomolu', 'Ikeja'],
  'Ila-Orangun': ['Ila', 'Ifedayo', 'Boluwaduro', 'Odo Otin', 'Boripe'],
  Ilaro: ['Yewa South', 'Yewa North', 'Ipokia', 'Ado-Odo/Ota', 'Ifo'],
  'Ilara-Mokin': ['Ifedore', 'Akure South', 'Akure North', 'Ondo West', 'Idanre'],
  'Ile-Ife': ['Ife Central', 'Ife East', 'Ife North', 'Ife South', 'Atakunmosa West'],
  'Ile-Oluji': ['Ile Oluji/Okeigbo', 'Ondo West', 'Ondo East', 'Idanre', 'Odigbo'],
  'Ilishan-Remo': ['Ikenne', 'Sagamu', 'Remo North', 'Odogbolu', 'Ijebu Ode'],
  Ilorin: ['Ilorin West', 'Ilorin East', 'Ilorin South', 'Asa', 'Moro'],
  Imota: ['Ikorodu', 'Kosofe', 'Epe', 'Shomolu', 'Ikeja'],
  Ipetumodu: ['Ife North', 'Ife Central', 'Ede North', 'Egbedore', 'Atakunmosa West'],
  Iree: ['Boripe', 'Ifelodun', 'Odo Otin', 'Boluwaduro', 'Osogbo'],
  Iwo: ['Iwo', 'Aiyedire', 'Ola Oluwa', 'Ejigbo', 'Ede North'],
  Jalingo: ['Jalingo', 'Ardo Kola', 'Yorro', 'Zing', 'Lau'],
  Jos: ['Jos North', 'Jos South', 'Jos East', 'Bassa', 'Riyom'],
  'Kafin Hausa': ['Kafin Hausa', 'Auyo', 'Hadejia', 'Birniwa', 'Malam Madori'],
  Kaltungo: ['Kaltungo', 'Shongom', 'Billiri', 'Balanga', 'Akko'],
  Kano: ['Kano Municipal', 'Gwale', 'Tarauni', 'Nasarawa', 'Fagge'],
  Karu: ['Karu', 'Keffi', 'Nasarawa', 'Kokona', 'Toto'],
  Kashere: ['Akko', 'Billiri', 'Kaltungo', 'Yamaltu/Deba', 'Gombe'],
  Katsina: ['Katsina', 'Batagarawa', 'Rimi', 'Kaita', 'Jibia'],
  'Katsina-Ala': ['Katsina-Ala', 'Ukum', 'Logo', 'Konshisha', 'Vandeikya'],
  'Kaura Namoda': ['Kaura Namoda', 'Zurmi', 'Birnin Magaji', 'Shinkafi', 'Gusau'],
  Keffi: ['Keffi', 'Karu', 'Kokona', 'Nasarawa', 'Toto'],
  Kiagbodo: ['Burutu', 'Bomadi', 'Patani', 'Ughelli South', 'Warri South-West'],
  Kontagora: ['Kontagora', 'Wushishi', 'Mariga', 'Rijau', 'Mashegu'],
  Kumbotso: ['Kumbotso', 'Gwale', 'Tarauni', 'Dawakin Kudu', 'Kano Municipal'],
  Lafia: ['Lafia', 'Obi', 'Doma', 'Keana', 'Nasarawa Eggon'],
  Lapai: ['Lapai', 'Agaie', 'Paikoro', 'Gurara', 'Chanchaga'],
  Lokoja: ['Lokoja', 'Koton Karfe', 'Ajaokuta', 'Adavi', 'Okene'],
  Maiduguri: ['Maiduguri', 'Jere', 'Konduga', 'Mafa', 'Kaga'],
  Makurdi: ['Makurdi', 'Gwer East', 'Gwer West', 'Gboko', 'Tarka'],
  Malete: ['Moro', 'Ilorin West', 'Edu', 'Ifelodun', 'Patigi'],
  Minna: ['Chanchaga', 'Bosso', 'Paikoro', 'Shiroro', 'Gurara'],
  Mkar: ['Gboko', 'Buruku', 'Tarka', 'Konshisha', 'Ushongo'],
  Monguno: ['Monguno', 'Marte', 'Kukawa', 'Nganzai', 'Magumeri'],
  Mowe: ['Obafemi-Owode', 'Ifo', 'Sagamu', 'Ewekoro', 'Abeokuta South'],
  Mubi: ['Mubi North', 'Mubi South', 'Maiha', 'Hong', 'Michika'],
  Nasarawa: ['Nasarawa', 'Toto', 'Karu', 'Keffi', 'Kokona'],
  'Ndufu-Alike': ['Ikwo', 'Abakaliki', 'Ezza South', 'Ishielu', 'Ohaukwu'],
  Nekede: ['Owerri West', 'Owerri Municipal', 'Owerri North', 'Mbaitoli', 'Ngor Okpala'],
  Nsukka: ['Nsukka', 'Igbo-Etiti', 'Uzo-Uwani', 'Igbo-Eze North', 'Igbo-Eze South'],
  Obudu: ['Obudu', 'Obanliku', 'Bekwarra', 'Ogoja', 'Yala'],
  Odeomu: ['Ayedire', 'Iwo', 'Isokan', 'Ayedaade', 'Irewole'],
  Offa: ['Offa', 'Oyun', 'Irepodun', 'Ifelodun', 'Asa'],
  Ogboko: ['Ideato South', 'Ideato North', 'Orlu', 'Nkwere', 'Isu'],
  Ogbomoso: ['Ogbomoso North', 'Ogbomoso South', 'Surulere', 'Oriire', 'Oyo East'],
  Oghara: ['Ethiope West', 'Ethiope East', 'Okpe', 'Sapele', 'Uvwie'],
  Ogume: ['Ndokwa West', 'Ndokwa East', 'Ukwuani', 'Oshimili North', 'Ika South'],
  Ogwashi: ['Aniocha South', 'Aniocha North', 'Oshimili South', 'Ika South', 'Ukwuani'],
  'Ogwashi-Uku': ['Aniocha South', 'Aniocha North', 'Oshimili South', 'Ika South', 'Ukwuani'],
  Ohodo: ['Igbo-Etiti', 'Uzo-Uwani', 'Nsukka', 'Udi', 'Ezeagu'],
  Ojo: ['Ojo', 'Amuwo-Odofin', 'Badagry', 'Alimosho', 'Ikeja'],
  Okada: ['Ovia North-East', 'Ovia South-West', 'Oredo', 'Egor', 'Uhunmwonde'],
  Okene: ['Okene', 'Adavi', 'Okehi', 'Ajaokuta', 'Lokoja'],
  Okerenkoko: ['Warri South-West', 'Warri South', 'Burutu', 'Bomadi', 'Patani'],
  Oko: ['Orumba North', 'Orumba South', 'Aguata', 'Anambra West', 'Awka South'],
  'Oko|Kwara': ['Isin', 'Irepodun', 'Ifelodun', 'Oyun', 'Offa'],
  Okitipupa: ['Okitipupa', 'Irele', 'Odigbo', 'Ilaje', 'Ese Odo'],
  Omoku: ['Ogba/Egbema/Ndoni', 'Ahoada East', 'Ahoada West', 'Emohua', 'Ikwerre'],
  'Omu-Aran': ['Irepodun', 'Ifelodun', 'Isin', 'Oyun', 'Offa'],
  Ondo: ['Ondo West', 'Ondo East', 'Ile Oluji/Okeigbo', 'Idanre', 'Odigbo'],
  Oro: ['Irepodun', 'Ifelodun', 'Offa', 'Oyun', 'Asa'],
  Osara: ['Adavi', 'Okene', 'Ajaokuta', 'Lokoja', 'Okehi'],
  Osogbo: ['Osogbo', 'Olorunda', 'Ede North', 'Egbedore', 'Irepodun'],
  Ota: ['Ado-Odo/Ota', 'Ifo', 'Ewekoro', 'Abeokuta South', 'Obafemi-Owode'],
  Otukpo: ['Otukpo', 'Ohimini', 'Okpokwu', 'Ogbadibo', 'Apa'],
  Otuoke: ['Ogbia', 'Yenagoa', 'Nembe', 'Brass', 'Southern Ijaw'],
  Owerri: ['Owerri Municipal', 'Owerri North', 'Owerri West', 'Mbaitoli', 'Ngor Okpala'],
  Owo: ['Owo', 'Ose', 'Akoko South-West', 'Akure North', 'Idanre'],
  'Oye-Ekiti': ['Oye', 'Ikole', 'Moba', 'Ido-Osi', 'Ado'],
  Oyo: ['Oyo East', 'Oyo West', 'Atiba', 'Afijio', 'Surulere'],
  Ozoro: ['Isoko North', 'Isoko South', 'Ndokwa East', 'Ughelli South', 'Patani'],
  Pankshin: ['Pankshin', 'Kanke', 'Kanam', 'Mangu', 'Bokkos'],
  Patigi: ['Patigi', 'Edu', 'Moro', 'Ifelodun', 'Kaiama'],
  'Port Harcourt': ['Port Harcourt', 'Obio-Akpor', 'Eleme', 'Ikwerre', 'Oyigbo'],
  Potiskum: ['Potiskum', 'Nangere', 'Fika', 'Fune', 'Damaturu'],
  Sagamu: ['Sagamu', 'Ikenne', 'Remo North', 'Odogbolu', 'Ijebu Ode'],
  'Seriki Sotayo': ['Obafemi-Owode', 'Ifo', 'Abeokuta South', 'Ewekoro', 'Sagamu'],
  Sokoto: ['Wamakko', 'Sokoto North', 'Sokoto South', 'Kware', 'Bodinga'],
  'Talata Mafara': ['Talata Mafara', 'Bakura', 'Maradun', 'Bukkuyum', 'Anka'],
  'Toru-Orua': ['Sagbama', 'Ekeremor', 'Yenagoa', 'Southern Ijaw', 'Kolokuma/Opokuma'],
  Ugbawka: ['Nkanu East', 'Nkanu West', 'Enugu East', 'Enugu South', 'Isi-Uzo'],
  Ugbokolo: ['Okpokwu', 'Ogbadibo', 'Ohimini', 'Otukpo', 'Apa'],
  Ukana: ['Essien Udim', 'Ikot Ekpene', 'Obot Akara', 'Ikono', 'Ini'],
  Uli: ['Ihiala', 'Orumba South', 'Aguata', 'Nnewi South', 'Ekwusigo'],
  Umudike: ['Ikwuano', 'Umuahia North', 'Umuahia South', 'Isiala Ngwa North', 'Bende'],
  Umudi: ['Nkwere', 'Isu', 'Njaba', 'Orlu', 'Ideato South'],
  Umunze: ['Orumba South', 'Orumba North', 'Aguata', 'Anambra West', 'Awka South'],
  Uturu: ['Isuikwuato', 'Umunneochi', 'Bende', 'Ohafia', 'Arochukwu'],
  Uyo: ['Uyo', 'Ibesikpo Asutan', 'Nsit Ibom', 'Etinan', 'Ibiono Ibom'],
  Uzairue: ['Etsako West', 'Etsako East', 'Etsako Central', 'Akoko-Edo', 'Owan East'],
  Wannune: ['Tarka', 'Gboko', 'Buruku', 'Gwer East', 'Makurdi'],
  Warri: ['Warri South', 'Uvwie', 'Udu', 'Warri South-West', 'Okpe'],
  Wudil: ['Wudil', 'Gaya', 'Dawakin Kudu', 'Warawa', 'Albasu'],
  Wukari: ['Wukari', 'Ibi', 'Donga', 'Takum', 'Gassol'],
  Yaba: ['Lagos Mainland', 'Surulere', 'Mushin', 'Shomolu', 'Ikeja'],
  Yenagoa: ['Yenagoa', 'Kolokuma/Opokuma', 'Southern Ijaw', 'Ogbia', 'Sagbama'],
  Yola: ['Yola North', 'Yola South', 'Girei', 'Fufore', 'Demsa'],
  Zaria: ['Zaria', 'Sabon Gari', 'Giwa', 'Soba', 'Igabi'],
  Okija: ['Ihiala', 'Ogbaru', 'Onitsha South', 'Ekwusigo', 'Nnewi South'],
  Aliero: ['Aleiro', 'Birnin Kebbi', 'Jega', 'Gwandu', 'Bunza'],
  'Makogi-Oba': ['Ifo', 'Obafemi-Owode', 'Ewekoro', 'Ado-Odo/Ota', 'Abeokuta South'],
  'Ijebu-Itele': ['Odogbolu', 'Ijebu Ode', 'Ijebu North', 'Ikenne', 'Sagamu'],
  'Agbarha-Otor': ['Ughelli North', 'Ughelli South', 'Ethiope East', 'Isoko North', 'Patani'],
  Akaeze: ['Ivo', 'Ohaozara', 'Onicha', 'Afikpo South', 'Afikpo North'],
  Ikwo: ['Ikwo', 'Ezza South', 'Abakaliki', 'Ishielu', 'Ezza North'],
  Umuagwo: ['Ohaji/Egbema', 'Owerri West', 'Ngor Okpala', 'Oguta', 'Oru West'],
};

const LOCAL_BY_TYPE = {
  university: (_state, town) => [
    `General Hospital ${town}`,
    `Government Secondary School ${town}`,
  ],
  polytechnic: (_state, town) => [
    `General Hospital ${town}`,
    `Government Secondary School ${town}`,
  ],
  college: (_state, town) => [
    `General Hospital ${town}`,
    `Demonstration Secondary School ${town}`,
    `Government Secondary School ${town}`,
  ],
};

const pickLgas = (state, town) => {
  const profile = STATES[state];
  if (!profile) return [];
  const all = profile.lgas;
  const hint = TOWN_LGAS[`${town}|${state}`] || TOWN_LGAS[town] || TOWN_LGAS[town.replace(/-.*/, '')];
  if (hint) return hint.slice(0, 5);
  const key = String(town || '')
    .toLowerCase()
    .split(/[\s,/-]+/)
    .find((part) => part.length >= 4) || '';
  const near = key ? all.filter((lga) => lga.toLowerCase().includes(key)) : [];
  if (near.length >= 2) {
    const rest = all.filter((lga) => !near.includes(lga));
    return [...near, ...rest].slice(0, 5);
  }
  return all.slice(0, 5);
};

const localInstitutions = (item) => {
  const maker = LOCAL_BY_TYPE[item.type] || LOCAL_BY_TYPE.university;
  return maker(item.state, item.town);
};

const jsString = (value) => JSON.stringify(value);

const writeStateLocations = () => {
  const lines = [
    '/**',
    ' * Fallback locations by Nigerian state / FCT.',
    ' * Used when an institution has no direct UNIVERSITY_LOCATIONS entry.',
    ' */',
    '',
    'export const STATE_LOCATIONS = {',
  ];

  for (const state of Object.keys(STATES).sort((a, b) => a.localeCompare(b))) {
    const profile = STATES[state];
    const lgas = profile.lgas.slice(0, 5);
    const institutions = STATE_INSTITUTIONS[state] || [
      `General Hospital ${state}`,
      `${state} State Ministry of Education`,
      `${state} Central Market`,
      `Government Secondary School ${state}`,
    ];
    lines.push(`  ${jsString(state)}: {`);
    lines.push(`    lgas: ${jsString(lgas)},`);
    lines.push(`    institutions: ${jsString(institutions)},`);
    lines.push('  },');
  }

  lines.push('};');
  lines.push('');
  lines.push('export const stateLocationFor = (state) => STATE_LOCATIONS[state] || null;');
  lines.push('');

  fs.writeFileSync(path.join(__dirname, 'stateLocations.js'), `${lines.join('\n')}\n`, 'utf8');
};

const writeUniversityLocations = () => {
  const map = { ...EXISTING };

  // Keep "Not provided" if present
  for (const item of INSTITUTIONS) {
    if (map[item.name]) continue;
    const entry = {
      state: item.state,
      hostCity: item.town,
      lgas: pickLgas(item.state, item.town),
      institutions: localInstitutions(item),
    };
    if (item.national) entry.national = true;
    map[item.name] = entry;
  }

  const lines = [
    '/**',
    ' * Authentic campus locations for local topic injection.',
    ' * Covers every institution in the frontend dropdown (universities, polytechnics, colleges).',
    ' * Each entry: State, host city, 4–5 nearby LGAs, and nearby institutions.',
    ' */',
    '',
    'export const UNIVERSITY_LOCATIONS = {',
  ];

  const names = Object.keys(map).sort((a, b) => a.localeCompare(b));
  for (const name of names) {
    const loc = map[name];
    lines.push(`  ${jsString(name)}: {`);
    lines.push(`    state: ${jsString(loc.state)},`);
    lines.push(`    hostCity: ${jsString(loc.hostCity)},`);
    if (loc.national) lines.push('    national: true,');
    lines.push(`    lgas: ${jsString(loc.lgas)},`);
    lines.push(`    institutions: ${jsString(loc.institutions || [])},`);
    lines.push('  },');
  }

  lines.push('};');
  lines.push('');
  lines.push('export const universityLocationFor = (name) => UNIVERSITY_LOCATIONS[name] || null;');
  lines.push('');

  fs.writeFileSync(path.join(__dirname, 'universityLocations.js'), `${lines.join('\n')}\n`, 'utf8');
  return { total: names.length, institutions: INSTITUTIONS.length };
};

writeStateLocations();
const result = writeUniversityLocations();
console.log('Wrote stateLocations.js and universityLocations.js');
console.log(result);
