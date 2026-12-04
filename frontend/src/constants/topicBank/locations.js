/**
 * States, area councils and local colour used when a topic is tied to a campus.
 * Area lists are real local governments (or FCT area councils), not an exhaustive gazette.
 */

export const STATES = {
  Abia: {
    lgas: ['Aba North', 'Aba South', 'Umuahia North', 'Umuahia South', 'Ohafia', 'Bende', 'Isiala Ngwa North', 'Osisioma', 'Ukwa East', 'Arochukwu'],
    markets: ['Ariaria Market', 'Ekeoha Shopping Centre', 'Umuahia Main Market'],
    livelihoods: ['garment making', 'leatherwork', 'palm-oil processing'],
  },
  Adamawa: {
    lgas: ['Yola North', 'Yola South', 'Mubi North', 'Mubi South', 'Numan', 'Ganye', 'Girei', 'Hong', 'Demsa', 'Gombi'],
    markets: ['Jimeta Modern Market', 'Mubi Main Market', 'Numan Market'],
    livelihoods: ['cattle trade', 'rice farming', 'fishing along the Benue'],
  },
  'Akwa Ibom': {
    lgas: ['Uyo', 'Eket', 'Ikot Ekpene', 'Oron', 'Abak', 'Itu', 'Mkpat-Enin', 'Ikot Abasi', 'Essien Udim', 'Eastern Obolo'],
    markets: ['Itam Market', 'Akpan Andem Market', 'Eket Main Market'],
    livelihoods: ['fishing', 'palm-oil processing', 'small-scale trading'],
  },
  Anambra: {
    lgas: ['Awka South', 'Awka North', 'Onitsha North', 'Onitsha South', 'Nnewi North', 'Nnewi South', 'Idemili North', 'Aguata', 'Ihiala', 'Njikoka'],
    markets: ['Onitsha Main Market', 'Nnewi Motorcycle Parts Market', 'Eke Awka Market'],
    livelihoods: ['auto-parts trading', 'retail trading', 'metal fabrication'],
  },
  Bauchi: {
    lgas: ['Bauchi', 'Alkaleri', 'Tafawa Balewa', 'Dass', 'Toro', 'Katagum', 'Misau', 'Ganjuwa', 'Itas/Gadau', 'Ningi'],
    markets: ['Wunti Market', 'Azare Market', 'Tafawa Balewa Market'],
    livelihoods: ['livestock rearing', 'maize farming', 'groundnut farming'],
  },
  Bayelsa: {
    lgas: ['Yenagoa', 'Southern Ijaw', 'Sagbama', 'Kolokuma/Opokuma', 'Brass', 'Ogbia', 'Nembe', 'Ekeremor'],
    markets: ['Swali Market', 'Opolo Market', 'Kaiama Market'],
    livelihoods: ['fishing', 'canoe transport', 'small-scale trading'],
  },
  Benue: {
    lgas: ['Makurdi', 'Gboko', 'Otukpo', 'Katsina-Ala', 'Buruku', 'Gwer East', 'Logo', 'Vandeikya', 'Kwande', 'Ukum'],
    markets: ['Wurukum Market', 'Gboko Main Market', 'Otukpo Market'],
    livelihoods: ['yam farming', 'soybean farming', 'orange farming'],
  },
  Borno: {
    lgas: ['Maiduguri', 'Jere', 'Konduga', 'Biu', 'Askira/Uba', 'Bama', 'Ngala', 'Hawul', 'Damboa', 'Gwoza'],
    markets: ['Monday Market', 'Custom Market', 'Biu Market'],
    livelihoods: ['grain trading', 'dry-season farming', 'livestock trade'],
  },
  'Cross River': {
    lgas: ['Calabar Municipal', 'Calabar South', 'Akpabuyo', 'Odukpani', 'Ikom', 'Ogoja', 'Obudu', 'Yakurr', 'Akamkpa', 'Obubra'],
    markets: ['Watt Market', 'Marian Market', 'Ikom Market'],
    livelihoods: ['cocoa farming', 'tourism services', 'fishing'],
  },
  Delta: {
    lgas: ['Uvwie', 'Warri South', 'Warri South-West', 'Sapele', 'Ethiope East', 'Ethiope West', 'Ughelli North', 'Okpe', 'Udu', 'Burutu'],
    markets: ['Effurun Market', 'Warri Main Market', 'Sapele Market'],
    livelihoods: ['fishing', 'oil-service petty trade', 'cassava processing'],
  },
  Ebonyi: {
    lgas: ['Abakaliki', 'Ebonyi', 'Izzi', 'Afikpo North', 'Ohaukwu', 'Ikwo', 'Ezza North', 'Ishielu', 'Ohaozara', 'Ivo'],
    markets: ['Abakaliki International Market', 'Afikpo Market', 'Ezza Market'],
    livelihoods: ['rice farming', 'salt trading', 'yam farming'],
  },
  Edo: {
    lgas: ['Oredo', 'Egor', 'Ikpoba-Okha', 'Ovia North-East', 'Ovia South-West', 'Esan West', 'Esan Central', 'Etsako West', 'Owan East', 'Akoko-Edo'],
    markets: ['Oba Market', 'New Benin Market', 'Ekpoma Market'],
    livelihoods: ['oil-palm processing', 'timber trading', 'retail trading'],
  },
  Ekiti: {
    lgas: ['Ado', 'Ikere', 'Ijero', 'Ikole', 'Oye', 'Efon', 'Emure', 'Ido-Osi', 'Ekiti West', 'Gbonyin'],
    markets: ['Oja Oba Ado-Ekiti', 'Ikere Market', 'Oye Market'],
    livelihoods: ['cocoa farming', 'cassava processing', 'palm-oil processing'],
  },
  Enugu: {
    lgas: ['Enugu North', 'Enugu South', 'Enugu East', 'Nsukka', 'Udi', 'Nkanu West', 'Nkanu East', 'Awgu', 'Igbo-Etiti', 'Ezeagu'],
    markets: ['Ogbete Market', 'Nsukka Main Market', 'Kenyetta Market'],
    livelihoods: ['coal-belt trading', 'cassava processing', 'retail trading'],
  },
  'Federal Capital Territory': {
    lgas: ['Abaji', 'Bwari', 'Gwagwalada', 'Kuje', 'Kwali', 'Municipal Area Council'],
    markets: ['Wuse Market', 'Garki Market', 'Gwagwalada Market'],
    livelihoods: ['peri-urban farming', 'public-service contracting', 'retail trading'],
  },
  Gombe: {
    lgas: ['Gombe', 'Akko', 'Billiri', 'Kaltungo', 'Yamaltu/Deba', 'Dukku', 'Balanga', 'Funakaye', 'Kwami', 'Nafada'],
    markets: ['Gombe Main Market', 'Billiri Market', 'Kumo Market'],
    livelihoods: ['grain farming', 'livestock rearing', 'groundnut farming'],
  },
  Imo: {
    lgas: ['Owerri Municipal', 'Owerri North', 'Owerri West', 'Orlu', 'Okigwe', 'Mbaitoli', 'Ideato North', 'Oguta', 'Ohaji/Egbema', 'Nwangele'],
    markets: ['Ekeonunwa Market', 'Relief Market', 'Orlu Market'],
    livelihoods: ['oil-palm processing', 'retail trading', 'cassava processing'],
  },
  Jigawa: {
    lgas: ['Dutse', 'Hadejia', 'Kazaure', 'Ringim', 'Gumel', 'Birnin Kudu', 'Kafin Hausa', 'Gwaram', 'Jahun', 'Babura'],
    markets: ['Dutse Ultra Modern Market', 'Hadejia Market', 'Gumel Market'],
    livelihoods: ['irrigation farming', 'livestock rearing', 'date-palm trading'],
  },
  Kaduna: {
    lgas: ['Kaduna North', 'Kaduna South', 'Igabi', 'Chikun', 'Zaria', 'Sabon Gari', 'Kachia', 'Zangon Kataf', 'Lere', 'Soba'],
    markets: ['Kaduna Central Market', 'Sabon Gari Market', 'Kawo Market'],
    livelihoods: ['tomato farming', 'textile trading', 'ginger farming'],
  },
  Kano: {
    lgas: ['Kano Municipal', 'Fagge', 'Dala', 'Gwale', 'Tarauni', 'Nasarawa', 'Ungogo', 'Wudil', 'Gaya', 'Dawakin Kudu'],
    markets: ['Kurmi Market', 'Sabon Gari Market', 'Kantin Kwari Market'],
    livelihoods: ['textile trading', 'irrigation farming', 'leatherwork'],
  },
  Katsina: {
    lgas: ['Katsina', 'Daura', 'Funtua', 'Malumfashi', 'Dutsin-Ma', 'Kankia', 'Mani', 'Bakori', 'Faskari', 'Batagarawa'],
    markets: ['Katsina Central Market', 'Funtua Market', 'Daura Market'],
    livelihoods: ['cotton farming', 'grain farming', 'livestock rearing'],
  },
  Kebbi: {
    lgas: ['Birnin Kebbi', 'Argungu', 'Yauri', 'Zuru', 'Jega', 'Bagudo', 'Arewa', 'Dandi', 'Koko/Besse', 'Maiyama'],
    markets: ['Birnin Kebbi Central Market', 'Argungu Market', 'Jega Market'],
    livelihoods: ['rice farming', 'fishing', 'onion farming'],
  },
  Kogi: {
    lgas: ['Lokoja', 'Okene', 'Kabba/Bunu', 'Dekina', 'Ankpa', 'Idah', 'Ajaokuta', 'Adavi', 'Okehi', 'Yagba East'],
    markets: ['Lokoja International Market', 'Okene Market', 'Anyigba Market'],
    livelihoods: ['cashew farming', 'fishing along the Niger', 'retail trading'],
  },
  Kwara: {
    lgas: ['Ilorin West', 'Ilorin East', 'Ilorin South', 'Offa', 'Oyun', 'Ifelodun', 'Irepodun', 'Moro', 'Patigi', 'Kaiama'],
    markets: ['Oja Oba', 'Mandate Market', 'Offa Market'],
    livelihoods: ['rice farming', 'shea butter processing', 'motorcycle transport'],
  },
  Lagos: {
    lgas: ['Ikeja', 'Alimosho', 'Kosofe', 'Mushin', 'Oshodi-Isolo', 'Surulere', 'Lagos Mainland', 'Lagos Island', 'Eti-Osa', 'Ikorodu', 'Ojo', 'Badagry', 'Epe', 'Amuwo-Odofin'],
    markets: ['Balogun Market', 'Computer Village', 'Mile 12 Market', 'Oyingbo Market'],
    livelihoods: ['informal retail', 'lagoon fishing', 'tech services in Yaba'],
  },
  Nasarawa: {
    lgas: ['Lafia', 'Keffi', 'Karu', 'Nasarawa', 'Akwanga', 'Kokona', 'Nasarawa Eggon', 'Doma', 'Obi', 'Toto'],
    markets: ['Lafia Modern Market', 'Keffi Market', 'Akwanga Market'],
    livelihoods: ['yam farming', 'solid-mineral communities', 'maize farming'],
  },
  Niger: {
    lgas: ['Chanchaga', 'Bosso', 'Suleja', 'Bida', 'Kontagora', 'Paikoro', 'Lapai', 'Gurara', 'Mokwa', 'Rijau'],
    markets: ['Minna Central Market', 'Bida Market', 'Suleja Market'],
    livelihoods: ['rice farming', 'shea butter processing', 'brass work'],
  },
  Ogun: {
    lgas: ['Abeokuta South', 'Abeokuta North', 'Sagamu', 'Ijebu Ode', 'Ijebu North', 'Ifo', 'Ado-Odo/Ota', 'Obafemi-Owode', 'Ikenne', 'Ewekoro'],
    markets: ['Kuto Market', 'Sagamu Market', 'Ijebu Ode Market'],
    livelihoods: ['cassava processing', 'cement-belt trading', 'cocoa farming'],
  },
  Ondo: {
    lgas: ['Akure South', 'Akure North', 'Ondo West', 'Ondo East', 'Owo', 'Idanre', 'Okitipupa', 'Ilaje', 'Ifedore', 'Akoko South-West'],
    markets: ['Oja Oba Akure', 'Ondo Central Market', 'Okitipupa Market'],
    livelihoods: ['cocoa farming', 'fishing', 'timber trading'],
  },
  Osun: {
    lgas: ['Osogbo', 'Olorunda', 'Ife Central', 'Ife East', 'Ilesa West', 'Ilesa East', 'Ede North', 'Iwo', 'Ejigbo', 'Irepodun'],
    markets: ['Oja Oba Osogbo', 'Ife Central Market', 'Owena Market'],
    livelihoods: ['cocoa farming', 'tie-dye textile work', 'retail trading'],
  },
  Oyo: {
    lgas: ['Ibadan North', 'Ibadan North-East', 'Ibadan North-West', 'Ibadan South-East', 'Ibadan South-West', 'Akinyele', 'Egbeda', 'Lagelu', 'Ogbomoso North', 'Oyo East', 'Iseyin', 'Saki West'],
    markets: ['Bodija Market', 'Oja Oba', 'Ogbomoso Main Market'],
    livelihoods: ['cocoa farming', 'cassava processing', 'foodstuff trading'],
  },
  Plateau: {
    lgas: ['Jos North', 'Jos South', 'Jos East', 'Barkin Ladi', 'Mangu', 'Pankshin', 'Bokkos', 'Shendam', 'Langtang North', 'Riyom'],
    markets: ['Terminus Market', 'Bukuru Market', 'Mangu Market'],
    livelihoods: ['potato farming', 'vegetable farming', 'mining communities'],
  },
  Rivers: {
    lgas: ['Port Harcourt', 'Obio-Akpor', 'Ikwerre', 'Eleme', 'Oyigbo', 'Khana', 'Gokana', 'Ahoada East', 'Bonny', 'Degema'],
    markets: ['Oil Mill Market', 'Mile 1 Market', 'Rumuokoro Market'],
    livelihoods: ['artisanal fishing', 'oil-host community trading', 'retail trading'],
  },
  Sokoto: {
    lgas: ['Sokoto North', 'Sokoto South', 'Wamakko', 'Tambuwal', 'Bodinga', 'Binji', 'Gwadabawa', 'Yabo', 'Shagari', 'Kebbe'],
    markets: ['Sokoto Central Market', 'Kara Market', 'Tambuwal Market'],
    livelihoods: ['onion farming', 'livestock rearing', 'leatherwork'],
  },
  Taraba: {
    lgas: ['Jalingo', 'Wukari', 'Bali', 'Takum', 'Sardauna', 'Gassol', 'Karim Lamido', 'Ardo Kola', 'Ibi', 'Zing'],
    markets: ['Jalingo Main Market', 'Wukari Market', 'Gembu Market'],
    livelihoods: ['tea farming', 'maize farming', 'fishing'],
  },
  Yobe: {
    lgas: ['Damaturu', 'Potiskum', 'Bade', 'Nguru', 'Geidam', 'Fika', 'Gujba', 'Nangere', 'Jakusko', 'Machina'],
    markets: ['Damaturu Main Market', 'Potiskum Cattle Market', 'Nguru Market'],
    livelihoods: ['grain trading', 'livestock rearing', 'gum-arabic collection'],
  },
  Zamfara: {
    lgas: ['Gusau', 'Kaura Namoda', 'Talata Mafara', 'Anka', 'Maru', 'Bungudu', 'Tsafe', 'Zurmi', 'Shinkafi', 'Bakura'],
    markets: ['Gusau Central Market', 'Kaura Namoda Market', 'Talata Mafara Market'],
    livelihoods: ['grain farming', 'livestock rearing', 'cotton farming'],
  },
};

export const stateLabel = (state) =>
  state === 'Federal Capital Territory' ? 'the Federal Capital Territory' : `${state} State`;

export const areaPhrase = (state, area) => {
  const unit = state === 'Federal Capital Territory' ? 'Area Council' : 'Local Government Area';
  return `${area} ${unit} of ${stateLabel(state)}`;
};

export const getStateProfile = (state) => STATES[state] || null;
