function wheelDetails(number) {
  return {
    title: `Rueda ${number}`,
    text: 'Gira para desplazar la silla en distintas direcciones.',
  };
}

export const CHAIR_PART_DETAILS = {
  ergo: {
    Ergo_Espaldar: {
      title: 'Soporte Lumbar',
      text: 'Malla transpirable con soporte ajustable en 5 alturas.',
    },
    Ergo_Respaldo_Estructura: {
      title: 'Marco del respaldo',
      text: 'Sostiene la malla y conserva la forma del respaldo.',
    },
    Ergo_Soporte_Respaldo: {
      title: 'Soporte del respaldo',
      text: 'Une el respaldo con la estructura que queda bajo el asiento.',
    },
    Ergo_Asiento: {
      title: 'Asiento Premium',
      text: 'Espuma viscoelástica de alta densidad.',
    },
    Ergo_Placa_Asiento: {
      title: 'Placa del asiento',
      text: 'Se sitúa debajo del cojín y lo sostiene sobre la carcasa.',
    },
    Ergo_Carcasa_Asiento: {
      title: 'Carcasa del asiento',
      text: 'Cubre la parte inferior del asiento y da forma a su base.',
    },
    Ergo_Reposabrazos_Izq: {
      title: 'Reposabrazos izquierdo',
      text: 'Ofrece un punto de apoyo para el antebrazo izquierdo.',
    },
    Ergo_Reposabrazos_Der: {
      title: 'Reposabrazos derecho',
      text: 'Ofrece un punto de apoyo para el antebrazo derecho.',
    },
    Ergo_Soporte_Reposabrazos: {
      title: 'Soporte de los reposabrazos',
      text: 'Vincula los reposabrazos con la estructura inferior del asiento.',
    },
    Ergo_Tubo_Superior: {
      title: 'Tubo superior',
      text: 'Es el tramo estrecho de la columna, situado debajo del asiento.',
    },
    Ergo_Collar_Columna: {
      title: 'Collar de la columna',
      text: 'Rodea la unión entre los dos tramos de la columna central.',
    },
    Ergo_Tubo_Soporte: {
      title: 'Tubo de soporte',
      text: 'Es el tramo inferior de la columna que se apoya en la base.',
    },
    Ergo_Base: {
      title: 'Base de cinco radios',
      text: 'Distribuye el peso de la silla entre las cinco ruedas.',
    },
    Ergo_Rueda_1: wheelDetails(1),
    Ergo_Rueda_2: wheelDetails(2),
    Ergo_Rueda_3: wheelDetails(3),
    Ergo_Rueda_4: wheelDetails(4),
    Ergo_Rueda_5: wheelDetails(5),
  },
  gamer: {
    HipRest1_Cloth_0: {
      title: 'Soporte Lumbar',
      text: 'Cojín que apoya la zona baja de la espalda. Las correas lo sujetan al respaldo.',
      anchorHeight: 0.14,
    },
    Chair_BackRest_Cloth_0: {
      title: 'Respaldo acolchado',
      text: 'Sostiene la espalda. Sus laterales elevados ayudan a centrar el torso.',
    },
    HeadRest1_Cloth_0: {
      title: 'Cojín cervical',
      text: 'Cojín superior que ofrece apoyo al cuello.',
    },
    Chair_Back_Hinge_Plastic_0: {
      title: 'Articulación del respaldo',
      text: 'Se monta en la parte inferior del respaldo, donde este se une al asiento.',
    },
    Chair_Seat_Hinge1_Plastic_0: {
      title: 'Carcasa de la articulación',
      text: 'Cubre la unión donde el asiento se conecta con el mecanismo del respaldo.',
    },
    Chair_Back_Axis_Aluminium_0: {
      title: 'Eje de reclinación',
      text: 'Barra transversal sobre la que gira la articulación del respaldo.',
    },
    Chair_Back_Adjustable_Aluminium_0: {
      title: 'Palanca de reclinación',
      text: 'Acciona el mecanismo de ajuste del respaldo.',
    },
    Chair_Seat_Cloth_0: {
      title: 'Asiento acolchado',
      text: 'Superficie acolchada que sostiene al usuario al sentarse.',
    },
    Chair_Seat_Plastic_0: {
      title: 'Carcasa del asiento',
      text: 'Cubre la estructura bajo el cojín, en la parte delantera del asiento.',
    },
    Chair_Seat_Aluminium_0: {
      title: 'Soporte metálico del asiento',
      text: 'Une la parte inferior del asiento con el mecanismo central.',
    },
    Left_Hand_Rest_Plastic_0: {
      title: 'Reposabrazos izquierdo',
      text: 'Ofrece un punto de apoyo para el antebrazo izquierdo.',
    },
    Right_Hand_Rest_Plastic_0: {
      title: 'Reposabrazos derecho',
      text: 'Ofrece un punto de apoyo para el antebrazo derecho.',
    },
    Chair_LegRest_Cloth_0: {
      title: 'Reposapiés acolchado',
      text: 'Sostiene las piernas cuando se extiende desde debajo del asiento.',
    },
    LegRest_Slider_Aluminium_0: {
      title: 'Guía del reposapiés',
      text: 'Permite deslizar el reposapiés para extenderlo y guardarlo.',
    },
    Chair_Height_Adjustable_Plastic_0: {
      title: 'Palanca de altura',
      text: 'Acciona el mecanismo que sube o baja el asiento.',
    },
    Chair_Pedestal_Aluminium_0: {
      title: 'Columna central',
      text: 'Conecta el mecanismo del asiento con el conjunto inferior de la silla.',
    },
    Chair_suspension_Aluminium_0: {
      title: 'Pieza inferior de la columna',
      text: 'Encaja en el centro de la base y recibe la columna del asiento.',
    },
    Chair_Base_Aluminium_0: {
      title: 'Base de cinco radios',
      text: 'Reparte el peso de la silla y sostiene una rueda en cada extremo.',
    },
    Wheel_1_Aluminium_0: wheelDetails(1),
    Wheel_2_Aluminium_0: wheelDetails(2),
    Wheel_3_Aluminium_0: wheelDetails(3),
    Wheel_4_Aluminium_0: wheelDetails(4),
    Wheel_5_Aluminium_0: wheelDetails(5),
  },
};
