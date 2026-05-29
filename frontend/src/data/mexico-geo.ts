export interface EstadoMunicipio {
  estado: string;
  municipios: string[];
}

export const MEXICO_GEO: EstadoMunicipio[] = [
  {
    estado: 'Aguascalientes',
    municipios: ['Aguascalientes', 'Asientos', 'Calvillo', 'Cosío', 'El Llano', 'Jesús María', 'Pabellón de Arteaga', 'Rincón de Romos', 'San Francisco de los Romo', 'San José de Gracia', 'Tepezalá'],
  },
  {
    estado: 'Baja California',
    municipios: ['Ensenada', 'Mexicali', 'Playas de Rosarito', 'Tecate', 'Tijuana'],
  },
  {
    estado: 'Baja California Sur',
    municipios: ['Comondú', 'La Paz', 'Loreto', 'Los Cabos', 'Mulegé'],
  },
  {
    estado: 'Campeche',
    municipios: ['Calkiní', 'Campeche', 'Candelaria', 'Carmen', 'Champotón', 'Escárcega', 'Hecelchakán', 'Hopelchén', 'Palizada', 'Tenabo'],
  },
  {
    estado: 'Chiapas',
    municipios: ['Berriozábal', 'Cintalapa', 'Comitán de Domínguez', 'Chiapa de Corzo', 'Chiapas de Corzo', 'Ocosingo', 'Palenque', 'San Cristóbal de las Casas', 'Tapachula', 'Tonalá', 'Tuxtla Gutiérrez', 'Villaflores'],
  },
  {
    estado: 'Chihuahua',
    municipios: ['Ahumada', 'Bocoyna', 'Camargo', 'Chihuahua', 'Ciudad Juárez', 'Cuauhtémoc', 'Delicias', 'Guachochi', 'Hidalgo del Parral', 'Jiménez', 'Madera', 'Meoqui', 'Nuevo Casas Grandes', 'Ojinaga', 'Urique'],
  },
  {
    estado: 'Ciudad de México',
    municipios: ['Álvaro Obregón', 'Azcapotzalco', 'Benito Juárez', 'Coyoacán', 'Cuajimalpa de Morelos', 'Cuauhtémoc', 'Gustavo A. Madero', 'Iztacalco', 'Iztapalapa', 'La Magdalena Contreras', 'Miguel Hidalgo', 'Milpa Alta', 'Tláhuac', 'Tlalpan', 'Venustiano Carranza', 'Xochimilco'],
  },
  {
    estado: 'Coahuila',
    municipios: ['Acuña', 'Frontera', 'Monclova', 'Múzquiz', 'Piedras Negras', 'Saltillo', 'San Pedro', 'Torreón'],
  },
  {
    estado: 'Colima',
    municipios: ['Armería', 'Colima', 'Comala', 'Coquimatlán', 'Cuauhtémoc', 'Ixtlahuacán', 'Manzanillo', 'Minatitlán', 'Tecomán', 'Villa de Álvarez'],
  },
  {
    estado: 'Durango',
    municipios: [
      'Canatlán', 'Canelas', 'Coneto de Comonfort', 'Cuencamé', 'Durango', 'El Oro', 'General Simón Bolívar',
      'Gómez Palacio', 'Guanaceví', 'Hidalgo', 'Inde', 'Lerdo', 'Mapimí', 'Mezquital', 'Nazas', 'Nombre de Dios',
      'Ocampo', 'El Mezquital', 'Otáez', 'Pánuco de Coronado', 'Peñón Blanco', 'Poanas', 'Pueblo Nuevo',
      'Rodeo', 'San Bernardo', 'San Dimas', 'San Juan de Guadalupe', 'San Juan del Río', 'San Luis del Cordero',
      'San Pedro del Gallo', 'Santa Clara', 'Santiago Papasquiaro', 'Súchil', 'Tamazula', 'Tepehuanes',
      'Tlahualilo', 'Topia', 'Vicente Guerrero',
    ],
  },
  {
    estado: 'Guanajuato',
    municipios: ['Abasolo', 'Acámbaro', 'Apaseo el Alto', 'Apaseo el Grande', 'Atarjea', 'Celaya', 'Comonfort', 'Cortazar', 'Cuerámaro', 'Doctor Mora', 'Dolores Hidalgo', 'Guanajuato', 'Irapuato', 'Jaral del Progreso', 'León', 'Moroleón', 'Pénjamo', 'Purísima del Rincón', 'Romita', 'Salamanca', 'Salvatierra', 'San Diego de la Unión', 'San Felipe', 'San Francisco del Rincón', 'San José Iturbide', 'San Luis de la Paz', 'Santa Catarina', 'Silao', 'Uriangato', 'Valle de Santiago', 'Villagrán', 'Xichú', 'Yuriria'],
  },
  {
    estado: 'Guerrero',
    municipios: ['Acapulco de Juárez', 'Chilpancingo de los Bravo', 'Iguala de la Independencia', 'Taxco de Alarcón', 'Zihuatanejo de Azueta', 'Tlapa de Comonfort', 'Petatlán', 'Atoyac de Álvarez'],
  },
  {
    estado: 'Hidalgo',
    municipios: ['Actopan', 'Apan', 'Huejutla de Reyes', 'Ixmiquilpan', 'Mineral de la Reforma', 'Mineral del Monte', 'Pachuca de Soto', 'Tizayuca', 'Tula de Allende', 'Tulancingo de Bravo'],
  },
  {
    estado: 'Jalisco',
    municipios: [
      'Acatic', 'Acatlán de Juárez', 'Ahualulco de Mercado', 'Amacueca', 'Amatitán', 'Ameca', 'Arandas',
      'Atemajac de Brizuela', 'Atengo', 'Atenguillo', 'Atotonilco el Alto', 'Atoyac', 'Autlán de Navarro',
      'Ayotlán', 'Ayutla', 'Bolanos', 'Bolaños', 'Cabo Corrientes', 'Cañadas de Obregón', 'Casimiro Castillo',
      'Chapala', 'Chimaltitán', 'Chiquilistlán', 'Cihuatlán', 'Ciudad Guzmán', 'Cocula', 'Colotlán',
      'Concepción de Buenos Aires', 'Cuautitlán de García Barragán', 'Cuautla', 'Cuquío', 'Degollado',
      'Ejutla', 'El Arenal', 'El Grullo', 'El Limón', 'El Salto', 'Encarnación de Díaz', 'Etzatlán',
      'Guadalajara', 'Guachinango', 'Hostotipaquillo', 'Huejúcar', 'Huejuquilla el Alto', 'Ixtlahuacán de los Membrillos',
      'Ixtlahuacán del Río', 'Jalostotitlán', 'Jamay', 'Jesús María', 'Jilotlán de los Dolores', 'Jocotepec',
      'Lagos de Moreno', 'La Barca', 'La Huerta', 'La Manzanilla de la Paz', 'Magdalena', 'Mascota',
      'Mazamitla', 'Mexticacán', 'Mezquitic', 'Mixtlán', 'Ocotlán', 'Ojuelos de Jalisco', 'Pihuamo',
      'Poncitlán', 'Puerto Vallarta', 'Quitupan', 'San Cristóbal de la Barranca', 'San Diego de Alejandría',
      'San Gabriel', 'San Ignacio Cerro Gordo', 'San Juan de los Lagos', 'San Juanito de Escobedo',
      'San Marcos', 'San Martín de Bolaños', 'San Martín Hidalgo', 'San Miguel el Alto', 'San Sebastián del Oeste',
      'Santa María de los Ángeles', 'Santa María del Oro', 'Sayula', 'Sierra de Amula', 'Talpa de Allende',
      'Tamazula de Gordiano', 'Tapalpa', 'Tecalitlán', 'Tecolotlán', 'Techaluta de Montenegro', 'Tenamaxtlán',
      'Teocaltiche', 'Teocuitatlán de Corona', 'Tepatitlán de Morelos', 'Tequila', 'Teuchitlán', 'Tizapán el Alto',
      'Tlajomulco de Zúñiga', 'Tlaquepaque', 'Tolimán', 'Tomatlán', 'Tonalá', 'Tonaya', 'Tonila',
      'Totatiche', 'Tototlán', 'Tuxcacuesco', 'Tuxcueca', 'Tuxpan', 'Unión de San Antonio', 'Unión de Tula',
      'Valle de Guadalupe', 'Valle de Juárez', 'Villa Corona', 'Villa Guerrero', 'Villa Hidalgo',
      'Villa Purificación', 'Yahualica de González Gallo', 'Zacoalco de Torres', 'Zapopan', 'Zapotiltic',
      'Zapotitlán de Vadillo', 'Zapotlán del Rey', 'Zapotlán el Grande', 'Zapotlanejo',
    ],
  },
  {
    estado: 'México',
    municipios: ['Almoloya de Juárez', 'Atizapán de Zaragoza', 'Chalco', 'Chimalhuacán', 'Cuautitlán Izcalli', 'Ecatepec de Morelos', 'Huixquilucan', 'Ixtapaluca', 'La Paz', 'Lerma', 'Metepec', 'Naucalpan de Juárez', 'Neza de la Palma', 'Nezahualcóyotl', 'Nicolás Romero', 'Tecámac', 'Texcoco', 'Tlalnepantla de Baz', 'Toluca', 'Tultitlán', 'Valle de Chalco Solidaridad', 'Zumpango'],
  },
  {
    estado: 'Michoacán',
    municipios: ['Apatzingán', 'Ciudad Hidalgo', 'Jacona', 'Jiquilpan', 'La Piedad', 'Lázaro Cárdenas', 'Los Reyes', 'Maravatío', 'Morelia', 'Pátzcuaro', 'Puruarán', 'Sahuayo', 'Uruapan', 'Zacapu', 'Zamora', 'Zitácuaro'],
  },
  {
    estado: 'Morelos',
    municipios: ['Cuernavaca', 'Cuautla', 'Jiutepec', 'Jojutla', 'Puente de Ixtla', 'Temixco', 'Xochitepec', 'Yautepec', 'Yecapixtla', 'Zacatepec'],
  },
  {
    estado: 'Nayarit',
    municipios: [
      'Acaponeta', 'Ahuacatlán', 'Amatlán de Cañas', 'Bahía de Banderas', 'Compostela',
      'Del Nayar', 'El Nayar', 'Huajicori', 'Ixtlán del Río', 'Jala', 'La Yesca',
      'Rosamorada', 'Ruíz', 'San Blas', 'San Pedro Lagunillas', 'Santa María del Oro',
      'Santiago Ixcuintla', 'Tecuala', 'Tepic', 'Tuxpan', 'Xalisco',
    ],
  },
  {
    estado: 'Nuevo León',
    municipios: ['Apodaca', 'Cadereyta Jiménez', 'García', 'General Escobedo', 'Guadalupe', 'Juárez', 'Linares', 'Montemorelos', 'Monterrey', 'Pesquería', 'Sabinas Hidalgo', 'Salinas Victoria', 'San Nicolás de los Garza', 'San Pedro Garza García', 'Santa Catarina'],
  },
  {
    estado: 'Oaxaca',
    municipios: ['Huajuapan de León', 'Juchitán de Zaragoza', 'Miahuatlán de Porfirio Díaz', 'Oaxaca de Juárez', 'Puerto Escondido', 'Salina Cruz', 'San Juan Bautista Tuxtepec', 'Santa Cruz Xoxocotlán', 'Tehuantepec', 'Tlacolula de Matamoros', 'Tlaxiaco', 'Tuxtepec', 'Zimatlán de Álvarez'],
  },
  {
    estado: 'Puebla',
    municipios: ['Acajete', 'Atlixco', 'Cholula', 'Cuautlancingo', 'Huejotzingo', 'Izúcar de Matamoros', 'Puebla', 'San Andrés Cholula', 'San Martín Texmelucan', 'Tehuacán', 'Teziutlán', 'Xicotepec'],
  },
  {
    estado: 'Querétaro',
    municipios: ['Amealco de Bonfil', 'Arroyo Seco', 'Cadereyta de Montes', 'Colón', 'Corregidora', 'El Marqués', 'Ezequiel Montes', 'Huimilpan', 'Jalpan de Serra', 'Landa de Matamoros', 'Pedro Escobedo', 'Peñamiller', 'Pinal de Amoles', 'Querétaro', 'San Juan del Río', 'Tequisquiapan', 'Tolimán'],
  },
  {
    estado: 'Quintana Roo',
    municipios: ['Bacalar', 'Benito Juárez', 'Cozumel', 'Felipe Carrillo Puerto', 'Isla Mujeres', 'José María Morelos', 'Lazaro Cárdenas', 'Othón P. Blanco', 'Puerto Morelos', 'Solidaridad', 'Tulum'],
  },
  {
    estado: 'San Luis Potosí',
    municipios: [
      'Ahualulco', 'Alaquines', 'Aquismón', 'Armadillo de los Infante', 'Cárdenas', 'Catorce',
      'Cedral', 'Cerritos', 'Cerro de San Pedro', 'Ciudad del Maíz', 'Ciudad Fernández', 'Ciudad Valles',
      'Coxcatlán', 'Charcas', 'Ébano', 'El Naranjo', 'Guadalcázar', 'Huehuetlán', 'Lagunillas',
      'Matehuala', 'Matlapa', 'Mexquitic de Carmona', 'Moctezuma', 'Nicolás Bravo', 'Rayón',
      'Rioverde', 'Salinas', 'San Antonio', 'San Ciro de Acosta', 'San Luis Potosí', 'San Martín Chalchicuautla',
      'San Nicolás Tolentino', 'San Vicente Tancuayalab', 'Santa Catarina', 'Santa María del Río',
      'Santo Domingo', 'Soledad de Graciano Sánchez', 'Tamasopo', 'Tamazunchale', 'Tampamolón Corona',
      'Tampacán', 'Tancanhuitz', 'Taninul', 'Tanlajas', 'Tanquián de Escobedo', 'Tierra Nueva',
      'Vanegas', 'Venado', 'Villa de Arriaga', 'Villa de Arista', 'Villa de Guadalupe', 'Villa de la Paz',
      'Villa de Ramos', 'Villa de Reyes', 'Villa Hidalgo', 'Villa Juárez', 'Xilitla', 'Zaragoza',
    ],
  },
  {
    estado: 'Sinaloa',
    municipios: ['Ahome', 'Angostura', 'Badiraguato', 'Concordia', 'Cosalá', 'Culiacán', 'Choix', 'El Fuerte', 'Elota', 'Escuinapa', 'Guasave', 'Mazatlán', 'Mocorito', 'Navolato', 'Rosario', 'Salvador Alvarado', 'San Ignacio', 'Sinaloa'],
  },
  {
    estado: 'Sonora',
    municipios: ['Agua Prieta', 'Caborca', 'Cajeme', 'Cananea', 'Guaymas', 'Hermosillo', 'Huatabampo', 'Magdalena', 'Navojoa', 'Nogales', 'Puerto Peñasco', 'San Luis Río Colorado', 'Santa Ana', 'Ures'],
  },
  {
    estado: 'Tabasco',
    municipios: ['Balancán', 'Cárdenas', 'Centla', 'Centro', 'Comalcalco', 'Cunduacán', 'Emiliano Zapata', 'Huimanguillo', 'Jalapa', 'Jalpa de Méndez', 'Jonuta', 'Macuspana', 'Nacajuca', 'Paraíso', 'Tacotalpa', 'Teapa', 'Tenosique'],
  },
  {
    estado: 'Tamaulipas',
    municipios: ['Altamira', 'Ciudad Madero', 'Ciudad Victoria', 'Jiménez', 'Laredo', 'Mante', 'Matamoros', 'Miguel Alemán', 'Nuevo Laredo', 'Reynosa', 'Río Bravo', 'Tampico'],
  },
  {
    estado: 'Tlaxcala',
    municipios: ['Apizaco', 'Calpulalpan', 'Chiautempan', 'Huamantla', 'Papalotla de Xicohténcatl', 'Santa Ana Chiautempan', 'Tepetitla de Lardizábal', 'Tlaxcala', 'Tlaxco', 'Tzompantepec', 'Xaloztoc', 'Zacatelco'],
  },
  {
    estado: 'Veracruz',
    municipios: ['Boca del Río', 'Coatzacoalcos', 'Córdoba', 'Cosamaloapan de Carpio', 'Jalapa', 'Las Choapas', 'Martínez de la Torre', 'Minatitlán', 'Nanchital de Lázaro Cárdenas del Río', 'Orizaba', 'Papantla', 'Poza Rica de Hidalgo', 'Tuxpan', 'Veracruz', 'Xalapa'],
  },
  {
    estado: 'Yucatán',
    municipios: ['Celestún', 'Izamal', 'Kanasín', 'Mérida', 'Motul de Felipe Carrillo Puerto', 'Progreso', 'Ticul', 'Tizimín', 'Umán', 'Valladolid'],
  },
  {
    estado: 'Zacatecas',
    municipios: [
      'Apozol', 'Apulco', 'Atolinga', 'Benito Juárez', 'Calera', 'Cañitas de Felipe Pescador',
      'Concepción del Oro', 'Cuauhtémoc', 'Chalchihuites', 'El Plateado de Joaquín Amaro', 'El Salvador',
      'Fresnillo', 'Genaro Codina', 'General Enrique Estrada', 'General Francisco R. Murguía',
      'General Pánfilo Natera', 'Guadalupe', 'Huanusco', 'Jalpa', 'Jerez', 'Jiménez del Teúl',
      'Juan Aldama', 'Juchipila', 'Loreto', 'Luis Moya', 'Mazapil', 'Melchor Ocampo', 'Mezquital del Oro',
      'Miguel Auza', 'Momax', 'Monte Escobedo', 'Morelos', 'Moyahua de Estrada', 'Nochistlán de Mejía',
      'Noria de Ángeles', 'Ojocaliente', 'Pánuco', 'Pinos', 'Río Grande', 'Sain Alto', 'Santa María de la Paz',
      'Sombrerete', 'Susticacán', 'Tabasco', 'Tepechitlán', 'Tepetongo', 'Teúl de González Ortega',
      'Tlaltenango de Sánchez Román', 'Trancoso', 'Trinidad García de la Cadena', 'Valparaíso',
      'Vetagrande', 'Villa de Cos', 'Villa García', 'Villa González Ortega', 'Villa Hidalgo',
      'Villanueva', 'Zacatecas',
    ],
  },
];

export function getMunicipios(estado: string): string[] {
  return MEXICO_GEO.find((e) => e.estado === estado)?.municipios ?? [];
}

export const ESTADOS = MEXICO_GEO.map((e) => e.estado);
