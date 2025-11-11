// Aplicación de Gestión de Órdenes de Trabajo
class OrdenesTrabajoApp {
    constructor() {
        this.trabajos = [];
        this.trabajoActual = null;
        this.db = null;
        this.isOnline = navigator.onLine;
        this.codigosSeleccionados = [];
        
        // Listas de validación
        this.validCoordinadores = ['LUIS HERNAN PASICHANA', 'JUAN CARLOS RIASCOS', 'HENRY TORREZ CASTRO', 'JAMID BACHIR ORTIZ ROJAS', 'JAIME ARTURO LOPEZ', 'JAIRO ALEXANDER ORTIZ', 'HENRY MARCELO PEREZ'];
        this.validCodigosMateriales = ['131162108001', '126121613001', '126121644002', '126121644003', '126121644005'];
        this.validNombresMateriales = ['BLOQUE DE ANCLAJE DE CONCRETO 300MM X 300MM X 150MM', 'CABLE ACSR 1/0AWG RAVEN MONOPOLAR CUBIERTO XLPE/HDPE 15KV 90°C NEGRO/GRIS', 'CABLE ACSR 1/0AWG RAVEN MONOPOLAR DESNUDO', 'CABLE ACSR 2/0AWG QUAIL MONOPOLAR DESNUDO', 'CABLE ACSR 4/0AWG PENGUIN MONOPOLAR DESNUDO'];
        
        this.init();
    }

    async init() {
        await this.initDB();
        this.setupEventListeners();
        this.loadTrabajos();
        this.updateStatusBar();
        this.checkPWAInstall();
    }

    // Datos de circuitos por zona
    getCircuitsByZone() {
        return {
            'Centro': [
                { value: '15CH01', label: '15CH01' },
                { value: '15CH02', label: '15CH02' },
                { value: '15CHTF1N3', label: '15CHTF1N3' },
                { value: '41CA07', label: '41CA07' },
                { value: '41CA08', label: '41CA08' },
                { value: '41CA09', label: '41CA09' },
                { value: '41CA10', label: '41CA10' },
                { value: '41CA11', label: '41CA11' },
                { value: '41CA12', label: '41CA12' },
                { value: '41CA13', label: '41CA13' },
                { value: '41CA14', label: '41CA14' },
                { value: '41CA15', label: '41CA15' },
                { value: '41CA20', label: '41CA20' },
                { value: '41CA41EX', label: '41CA41EX' },
                { value: '41CA41RB', label: '41CA41RB' },
                { value: '41CA41BA', label: '41CA41BA' },
                { value: '41CA41NA', label: '41CA41NA' },
                { value: '41CA41CL', label: '41CA41CL' },
                { value: '41CL01', label: '41CL01' },
                { value: '41EN01', label: '41EN01' },
                { value: '41ENTF1N3', label: '41ENTF1N3' },
                { value: '41JA15CH', label: '41JA15CH' },
                { value: '41JA16', label: '41JA16' },
                { value: '41JA17', label: '41JA17' },
                { value: '41JA18', label: '41JA18' },
                { value: '41JA19', label: '41JA19' },
                { value: '41JA41EN', label: '41JA41EN' },
                { value: '41PA01', label: '41PA01' },
                { value: '41PA02', label: '41PA02' },
                { value: '41PA03', label: '41PA03' },
                { value: '41PA04', label: '41PA04' },
                { value: '41PA05', label: '41PA05' },
                { value: '41PA06', label: '41PA06' },
                { value: '41RB01', label: '41RB01' },
                { value: '41RB54SP', label: '41RB54SP' },
                { value: '41RB59TN', label: '41RB59TN' },
                { value: '59TN01', label: '59TN01' },
                { value: '59TN02', label: '59TN02' }
            ],
            'Sur': [
                // Aquí van los circuitos de la zona Sur
                { value: '41SU01', label: '41SU01' },
                { value: '41SU02', label: '41SU02' },
                { value: '41SU03', label: '41SU03' },
                { value: '41SU04', label: '41SU04' }
            ],
            'Norte': [
                // Aquí van los circuitos de la zona Norte
                { value: '41NO01', label: '41NO01' },
                { value: '41NO02', label: '41NO02' },
                { value: '41NO03', label: '41NO03' },
                { value: '41NO04', label: '41NO04' }
            ],
            'Occidente': [
                // Aquí van los circuitos de la zona Occidente
                { value: '41OC01', label: '41OC01' },
                { value: '41OC02', label: '41OC02' },
                { value: '41OC03', label: '41OC03' },
                { value: '41OC04', label: '41OC04' }
            ],
            'Pacífico': [
                // Aquí van los circuitos de la zona Pacífico
                { value: '41PA01', label: '41PA01' },
                { value: '41PA02', label: '41PA02' },
                { value: '41PA03', label: '41PA03' },
                { value: '41PA04', label: '41PA04' }
            ]
        };
    }

    // Actualizar circuitos según la zona seleccionada
    updateCircuitsByZone(zona) {
        const circuitoSelect = document.getElementById('circuito');
        const circuitsData = this.getCircuitsByZone();
        
        // Limpiar opciones existentes
        circuitoSelect.innerHTML = '';
        
        if (!zona) {
            // Si no hay zona seleccionada
            const defaultOption = document.createElement('option');
            defaultOption.value = '';
            defaultOption.textContent = 'Primero seleccione una zona...';
            circuitoSelect.appendChild(defaultOption);
            return;
        }
        
        // Agregar opción por defecto
        const selectOption = document.createElement('option');
        selectOption.value = '';
        selectOption.textContent = 'Seleccionar circuito...';
        circuitoSelect.appendChild(selectOption);
        
        // Agregar circuitos de la zona seleccionada
        const circuits = circuitsData[zona] || [];
        circuits.forEach(circuit => {
            const option = document.createElement('option');
            option.value = circuit.value;
            option.textContent = circuit.label;
            circuitoSelect.appendChild(option);
        });
    }

    // Manejo de códigos seleccionados
    agregarCodigo(tipo, codigo, descripcion) {
        // Verificar si el código ya existe
        const codigoExistente = this.codigosSeleccionados.find(c => c.codigo === codigo);
        if (codigoExistente) {
            return; // No agregar duplicados
        }

        // Agregar el nuevo código
        const nuevoCodigo = {
            id: Date.now(), // ID único
            tipo: tipo, // 'trabajo' o 'falla'
            codigo: codigo,
            descripcion: descripcion
        };
        
        this.codigosSeleccionados.push(nuevoCodigo);
        this.actualizarVisualizacionCodigos();
        this.actualizarDescripcionTrabajos();
    }

    eliminarCodigo(id) {
        this.codigosSeleccionados = this.codigosSeleccionados.filter(c => c.id !== id);
        this.actualizarVisualizacionCodigos();
        this.actualizarDescripcionTrabajos();
    }

    actualizarVisualizacionCodigos() {
        const container = document.getElementById('codigosSeleccionados');
        
        if (this.codigosSeleccionados.length === 0) {
            container.innerHTML = '<div class="codigos-vacios">No hay códigos seleccionados</div>';
            return;
        }

        container.innerHTML = '';
        
        this.codigosSeleccionados.forEach(codigo => {
            const tag = document.createElement('div');
            tag.className = `codigo-tag ${codigo.tipo}`;
            tag.innerHTML = `
                <span class="codigo-codigo">${codigo.codigo}</span>
                <span class="codigo-descripcion" title="${codigo.descripcion}">${codigo.descripcion}</span>
                <button class="codigo-eliminar" onclick="app.eliminarCodigo(${codigo.id})" title="Eliminar código">
                    ×
                </button>
            `;
            container.appendChild(tag);
        });
    }

    actualizarDescripcionTrabajos() {
        const descripcionField = document.getElementById('descripcionTrabajos');
        
        if (this.codigosSeleccionados.length === 0) {
            return; // No modificar si no hay códigos
        }

        // Crear texto con los códigos
        const codigosTexto = this.codigosSeleccionados.map(c => {
            const tipoTexto = c.tipo === 'trabajo' ? 'TRABAJO' : 'FALLA';
            return `${tipoTexto}: ${c.codigo} - ${c.descripcion}`;
        }).join('\n');

        // Agregar a la descripción existente
        const descripcionActual = descripcionField.value.trim();
        const nuevaDescripcion = descripcionActual 
            ? `${descripcionActual}\n\nCÓDIGOS SELECCIONADOS:\n${codigosTexto}`
            : `CÓDIGOS SELECCIONADOS:\n${codigosTexto}`;

        descripcionField.value = nuevaDescripcion;
    }

    obtenerTextoCodigo(selectElement) {
        if (!selectElement || !selectElement.value) return null;
        
        const option = selectElement.options[selectElement.selectedIndex];
        if (!option || option.value === '') return null;
        
        // Extraer código y descripción del texto del option
        const textoCompleto = option.textContent;
        const match = textoCompleto.match(/^([A-Z0-9]+)\s*-\s*(.+)$/);
        
        if (match) {
            return {
                codigo: match[1],
                descripcion: match[2]
            };
        } else {
            return {
                codigo: selectElement.value,
                descripcion: textoCompleto
            };
        }
    }



    // Validación de campos con opciones permitidas
    obtenerOpcionesPermitidas(tipo) {
        const opciones = {};
        
        // Municipios
        opciones.municipio = [
            'Pasto', 'Tumaco', 'Ipiales', 'Chachaguí', 'Barbacoas', 'Buesaco', 'Contadero', 'Cuaspud', 'Cumbal', 'Córdoba',
            'El Charco', 'El Tambo', 'Francisco Pizarro', 'Iles', 'Imués', 'La Florida', 'La Unión', 'Leiva', 'Linares', 'Mallama',
            'Mosquera', 'Olaya Herrera', 'Ospina', 'Policarpa', 'Potosí', 'Providencia', 'Puerres', 'Pupiales', 'Ricaurte',
            'Roberto Payán', 'Samaniego', 'Sandona', 'San Bernardo', 'San Pablo', 'Santacruz', 'Sapuyes', 'Tangua', 'Túquerres', 'Yacuanquer',
            'Aldana', 'Ancuya', 'Arboleda', 'Belén', 'Berruecos', 'Chiles', 'El Peñol', 'El Rosario', 'Funes',
            'Guaitarilla', 'Gualmatán', 'La Llanada', 'Los Andes', 'Magüí Payán', 'Nariño', 'Pamplonita',
            'San Lorenzo', 'San Pedro de Cartago', 'Santafé de Bogotá', 'Tablón de Gómez', 'Taminango', 'Zapuí'
        ];
        
        // Códigos de trabajo (todos los códigos disponibles)
        opciones.codigoTrabajo = [
            'F000', 'F001', 'F002', 'F003', 'F004', 'F005', 'F006', 'F007', 'F008', 'F009',
            'F010', 'F011', 'F012', 'F013', 'F014', 'F015', 'F016', 'F017', 'F018', 'F019',
            'F020', 'F021', 'F022', 'F023', 'F024', 'F025', 'F026', 'F027', 'F028',
            'F250', 'F251', 'F252', 'F253', 'F254', 'F255', 'F256', 'F257', 'F258', 'F259', 'F260', 'F261',
            'F350', 'F351', 'F352', 'F353', 'F354', 'F355', 'F356', 'F357', 'F358', 'F359', 'F360', 'F361',
            'F362', 'F363', 'F364', 'F365', 'F366', 'F367', 'F368', 'F369', 'F370', 'F371', 'F372', 'F373', 'F374', 'F375', 'F376',
            'P100', 'P101', 'P102', 'P103', 'P104', 'P105', 'P106', 'P107', 'P108', 'P109', 'P110', 'P111', 'P112', 'P113', 'P114', 'P115', 'P116', 'P117', 'P118', 'P119', 'P120', 'P121', 'P122', 'P123', 'P124', 'P125', 'P126', 'P127',
            'P300', 'P301', 'P302', 'P303', 'P304', 'P305', 'P306', 'P307', 'P308', 'P309', 'P310', 'P311', 'P312',
            'P450', 'P451', 'P452', 'P453', 'P454', 'P455', 'P456', 'P457', 'P458', 'P459', 'P460', 'P461', 'P462', 'P463', 'P464', 'P465', 'P466', 'P467', 'P468', 'P469', 'P470', 'P471', 'P472',
            'O200', 'O201', 'O202', 'O203', 'O204', 'O205', 'O206',
            'M001', 'M002', 'M003', 'M004', 'M005', 'M006', 'M007', 'M008',
            'P501', 'P502', 'P503'
        ];
        
        // Códigos de falla (los mismos que trabajo)
        opciones.codigoFalla = opciones.codigoTrabajo;
        
        // Coordinadores
        opciones.coordinador = [
            'LUIS HERNAN PASICHANA', 'JUAN CARLOS RIASCOS', 'HENRY TORREZ CASTRO', 
            'JAMID BACHIR ORTIZ ROJAS', 'JAIME ARTURO LOPEZ', 'JAIRO ALEXANDER ORTIZ', 'HENRY MARCELO PEREZ'
        ];
        
        // Subestaciones
        opciones.subestacion = ['CHACHAGUI', 'CATAMBUCO', 'ENCANO', 'JAMONDINO', 'PASTO', 'RIO BOBO', 'TANGUA'];
        
        // Códigos de estructura básicos
        opciones.codigoEstructura = ['15CH01', '15CH02', '15CHTF1N3', '41CA07', '41CA08', '41CA09', '41CA10', '41CA11', '41CA12', '41CA13', '41CA14', '41CA15', '41CA20', '41CA41EX', '41CA41RB', '41CA41BA', '41CA41NA', '41CA41CL', '41CL01', '41EN01', '41ENTF1N3', '41JA15CH', '41JA16', '41JA17', '41JA18', '41JA19', '41JA41EN', '41PA01', '41PA02', '41PA03', '41PA04', '41PA05', '41PA06', '41PA07', '41PA08', '41PA09', '41PA10', '41PA11', '41PA12'];
        
        // Materiales
        opciones.materiales = [
            '131162108001', '126121613001', '126121644002', '126121644003', '126121644005'
        ];
        
        return opciones[tipo] || [];
    }

    validarCampoPermitido(inputElement, tipo) {
        const valor = inputElement.value.trim();
        const opciones = this.obtenerOpcionesPermitidas(tipo);
        
        if (valor === '') return; // Campo vacío es válido (puede ser opcional)
        
        // Verificar si el valor está en las opciones permitidas
        const esValido = opciones.some(opcion => 
            opcion.toLowerCase() === valor.toLowerCase()
        );
        
        if (!esValido) {
            // Mostrar mensaje de error
            const errorMsg = `El valor "${valor}" no está en la lista de opciones permitidas para ${tipo}`;
            this.mostrarErrorValidacion(inputElement, errorMsg);
            inputElement.value = ''; // Limpiar el campo
            return false;
        } else {
            this.limpiarErrorValidacion(inputElement);
            return true;
        }
    }

    mostrarErrorValidacion(inputElement, mensaje) {
        this.limpiarErrorValidacion(inputElement);
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-validacion';
        errorDiv.textContent = mensaje;
        
        inputElement.style.borderColor = '#e53e3e';
        inputElement.parentNode.appendChild(errorDiv);
    }

    limpiarErrorValidacion(inputElement) {
        inputElement.style.borderColor = '';
        const errorDiv = inputElement.parentNode.querySelector('.error-validacion');
        if (errorDiv) {
            errorDiv.remove();
        }
    }

    handleCodigoTrabajoSeleccionado(codigo) {
        // Buscar la descripción del código en la base de datos
        const descripciones = {
            'F000': 'Fusible Directo', 'F001': 'Acercamiento De Línea', 'F002': 'Inversión De Fases', 'F003': 'Puente Roto',
            'F004': 'Puente Flojo 13.2 Kv', 'F005': 'Abrir Puente 13.2 Kv', 'F006': 'Cerrar Puente 13.2 Kv', 'F007': 'Línea En El Suelo 13.2 Kv',
            'F008': 'Objetos Sobre Red 13.2 Kv', 'F009': 'Líneas Cruzadas / Distencionadas', 'F010': 'Sobrecarga Del Circuito', 'F011': 'Fusible Quemado Del Seccionador',
            'F012': 'Cañuela Quemada Del Seccionador', 'F013': 'Obc. Seccionador Dañado', 'F014': 'Aislador Dañado', 'F015': 'Línea Suelta Del Aislador',
            'F016': 'Condiciones Atmosféricas', 'F017': 'Fallas Por Operación', 'F018': 'Disparo Por Sobre corriente', 'F019': 'Disparo Por Línea A Tierra',
            'F020': 'Poste Quebrado En M.T', 'F021': 'Disparo Por Sobre voltaje', 'F022': 'Anclaje Roto', 'F023': 'Anclaje Energizado',
            'F024': 'Reconectador Falla', 'F025': 'Mufas Averiadas', 'F026': 'Línea Subterránea', 'F027': 'Particulares En La Red', 'F028': 'Otra Causa',
            'F250': 'Fusibles Quemados Transformador', 'F251': 'Cañuela Quemada Transformador', 'F252': 'Cuba Del Transformador Energizada', 'F253': 'Corta Circuito Dañado',
            'F254': 'Pararrayos Explotado', 'F255': 'Bajante Roto 13.2Kv', 'F256': 'Fallas Equipo Adicional (Macro medidores)', 'F257': 'Fallas Trafo (Aéreo/Subterráneo)',
            'F258': 'Fallas De Protecciones Trafo/Cables', 'F259': 'Fuga De Aceite', 'F260': 'Transformador Quemado', 'F261': 'Otra Causa',
            'F350': 'Bajante Roto', 'F351': 'Bajante Quemado', 'F352': 'Bajante Aislado', 'F353': 'Conector Dañado', 'F354': 'Borne Flojo',
            'F355': 'Borne Quemado', 'F356': 'Borne Aislado', 'F357': 'Objetos Sobre La Red', 'F358': 'Línea En El Suelo', 'F359': 'Líneas Cruzadas / Destempladas',
            'F360': 'Acometida En Corto', 'F361': 'Poste Baja Tensión Quebrado', 'F362': 'Fase Aterrizada', 'F363': 'Totalizador Quemado', 'F364': 'Daño Interno',
            'F365': 'Contador Quemado', 'F366': 'Bornera Del Contador Quemada', 'F367': 'Neutro Aislado Y/O Roto Acometida', 'F368': 'Neutro Aislado Y/O Roto De Baja Tensión',
            'F369': 'Neutro Aislado Y/O Roto De Bajantes De Trans', 'F370': 'Anclaje Energizado', 'F371': 'Anclaje Roto', 'F372': 'Línea Subterránea',
            'F373': 'Acercamiento De Línea', 'F374': 'Puente Roto', 'F375': 'Particulares En La Red', 'F376': 'Otra Causa',
            'P100': 'Mantenimiento Red Aérea', 'P101': 'Reubicación De Línea 13.2 Kv', 'P102': 'Retiro De Línea 13.2 Kv', 'P103': 'Remodelación Línea 13.2 Kv',
            'P104': 'Poda De Arboles', 'P105': 'Conexión Red Aérea Nueva', 'P106': 'Mantenimiento Red Subterránea', 'P107': 'Pruebas Operativas',
            'P108': 'Transferencia De Carga', 'P109': 'Retiro De Poste En 13.2 Kv', 'P110': 'Reubicación De Poste En 13.2 Kv', 'P111': 'Cambio De Poste En 13.2 Kv',
            'P112': 'Retiro Anclaje En 13,2 Kv.', 'P113': 'Solicitud Por Usuarios', 'P114': 'Otras Causas De Progragramacion', 'P115': 'Abrir Seccionador',
            'P116': 'Cerrar Seccionador', 'P117': 'Abrir Reconectador', 'P118': 'Cerrar Reconectador', 'P119': 'Abrir O.B.C.', 'P120': 'Cerrar O.B.C.',
            'P121': 'Suspensión Del Circuito', 'P122': 'Conexión Red Subterránea Nueva', 'P123': 'Reubicación Anclaje', 'P124': 'Reposición Anclaje',
            'P125': 'Encamisado De Línea', 'P126': 'Apertura De Huecos', 'P127': 'Contratista En La Red',
            'P300': 'Conexión Transformador Nuevo', 'P301': 'Montaje Desmontaje Equipo Adicional', 'P302': 'Ponchar Bajante Flojo', 'P303': 'Cambio De Pararrayos',
            'P304': 'Reposición Línea A Tierra', 'P305': 'Desmontaje De Transformador', 'P306': 'Montaje De Transformador', 'P307': 'Abrir Corta Circuito',
            'P308': 'Cerrar Corta Circuito', 'P309': 'Cambio De Cortacircuitos', 'P310': 'Mantenimiento De Transformador', 'P311': 'Contratista En Baja Tensión',
            'P312': 'Otras Causas',
            'P450': 'Mantenimiento Red Aérea', 'P451': 'Aislar Red De Baja Tensión', 'P452': 'Reubicación De Línea', 'P453': 'Retiro De Línea',
            'P454': 'Remodelación De Línea', 'P455': 'Colocación Separadores', 'P456': 'Retiro Poste De Baja Tensión', 'P457': 'Reubicación De Poste De Baja Tensión',
            'P458': 'Cambio De Poste De Baja Tensión', 'P459': 'Retiro De Anclaje', 'P460': 'Conexión Red Aérea Nueva', 'P461': 'Mantenimiento Red Subterránea',
            'P462': 'Conexión Red Subterránea Nueva', 'P463': 'Reparación Salida Transformador', 'P464': 'Remodelación Contratista', 'P465': 'Reubicación Anclaje',
            'P466': 'Reposición Anclaje', 'P467': 'Cambio De Acometida', 'P468': 'Encamisado De Línea', 'P469': 'Abrir Puente', 'P470': 'Cerrar Puente',
            'P471': 'Apertura De Huecos', 'P472': 'Contratista En La Red',
            'O200': 'Operaciones Para Localizar Daño', 'O201': 'Trabajos En Línea Viva', 'O202': 'Se Reviso Y No Se Encontró Daño',
            'O203': 'Trabajo En Alumbrado Publico', 'O204': 'Circuito Identificado Incorrecto', 'O205': 'Otras Causas En Baja Tensión', 'O206': 'Otras Causas Sin Especificar',
            'M001': 'Abrir Seccionador', 'M002': 'Cerrar Seccionador', 'M003': 'Abrir Transformador', 'M004': 'Cerrar Transformador',
            'M005': 'Abrir Seccionador Obc', 'M006': 'Cerrar Seccionador Obc', 'M007': 'Abrir Reconectador', 'M008': 'Cerrar Reconectador',
            'P501': 'Mto Modulo Transf 115/13,2 Kv.', 'P502': 'Mto Modulo Transf 115/34,5 Kv', 'P503': 'Mto Modulo Transf 34,5/ 13,2 Kv'
        };

        const descripcion = descripciones[codigo] || codigo;
        this.agregarCodigo('trabajo', codigo, descripcion);
    }

    handleCodigoFallaSeleccionado(codigo) {
        // Usar las mismas descripciones
        const descripciones = {
            'F000': 'Fusible Directo', 'F001': 'Acercamiento De Línea', 'F002': 'Inversión De Fases', 'F003': 'Puente Roto',
            'F004': 'Puente Flojo 13.2 Kv', 'F005': 'Abrir Puente 13.2 Kv', 'F006': 'Cerrar Puente 13.2 Kv', 'F007': 'Línea En El Suelo 13.2 Kv',
            'F008': 'Objetos Sobre Red 13.2 Kv', 'F009': 'Líneas Cruzadas / Distencionadas', 'F010': 'Sobrecarga Del Circuito', 'F011': 'Fusible Quemado Del Seccionador',
            'F012': 'Cañuela Quemada Del Seccionador', 'F013': 'Obc. Seccionador Dañado', 'F014': 'Aislador Dañado', 'F015': 'Línea Suelta Del Aislador',
            'F016': 'Condiciones Atmosféricas', 'F017': 'Fallas Por Operación', 'F018': 'Disparo Por Sobre corriente', 'F019': 'Disparo Por Línea A Tierra',
            'F020': 'Poste Quebrado En M.T', 'F021': 'Disparo Por Sobre voltaje', 'F022': 'Anclaje Roto', 'F023': 'Anclaje Energizado',
            'F024': 'Reconectador Falla', 'F025': 'Mufas Averiadas', 'F026': 'Línea Subterránea', 'F027': 'Particulares En La Red', 'F028': 'Otra Causa',
            'F250': 'Fusibles Quemados Transformador', 'F251': 'Cañuela Quemada Transformador', 'F252': 'Cuba Del Transformador Energizada', 'F253': 'Corta Circuito Dañado',
            'F254': 'Pararrayos Explotado', 'F255': 'Bajante Roto 13.2Kv', 'F256': 'Fallas Equipo Adicional (Macro medidores)', 'F257': 'Fallas Trafo (Aéreo/Subterráneo)',
            'F258': 'Fallas De Protecciones Trafo/Cables', 'F259': 'Fuga De Aceite', 'F260': 'Transformador Quemado', 'F261': 'Otra Causa',
            'F350': 'Bajante Roto', 'F351': 'Bajante Quemado', 'F352': 'Bajante Aislado', 'F353': 'Conector Dañado', 'F354': 'Borne Flojo',
            'F355': 'Borne Quemado', 'F356': 'Borne Aislado', 'F357': 'Objetos Sobre La Red', 'F358': 'Línea En El Suelo', 'F359': 'Líneas Cruzadas / Destempladas',
            'F360': 'Acometida En Corto', 'F361': 'Poste Baja Tensión Quebrado', 'F362': 'Fase Aterrizada', 'F363': 'Totalizador Quemado', 'F364': 'Daño Interno',
            'F365': 'Contador Quemado', 'F366': 'Bornera Del Contador Quemada', 'F367': 'Neutro Aislado Y/O Roto Acometida', 'F368': 'Neutro Aislado Y/O Roto De Baja Tensión',
            'F369': 'Neutro Aislado Y/O Roto De Bajantes De Trans', 'F370': 'Anclaje Energizado', 'F371': 'Anclaje Roto', 'F372': 'Línea Subterránea',
            'F373': 'Acercamiento De Línea', 'F374': 'Puente Roto', 'F375': 'Particulares En La Red', 'F376': 'Otra Causa',
            'P100': 'Mantenimiento Red Aérea', 'P101': 'Reubicación De Línea 13.2 Kv', 'P102': 'Retiro De Línea 13.2 Kv', 'P103': 'Remodelación Línea 13.2 Kv',
            'P104': 'Poda De Arboles', 'P105': 'Conexión Red Aérea Nueva', 'P106': 'Mantenimiento Red Subterránea', 'P107': 'Pruebas Operativas',
            'P108': 'Transferencia De Carga', 'P109': 'Retiro De Poste En 13.2 Kv', 'P110': 'Reubicación De Poste En 13.2 Kv', 'P111': 'Cambio De Poste En 13.2 Kv',
            'P112': 'Retiro Anclaje En 13,2 Kv.', 'P113': 'Solicitud Por Usuarios', 'P114': 'Otras Causas De Progragramacion', 'P115': 'Abrir Seccionador',
            'P116': 'Cerrar Seccionador', 'P117': 'Abrir Reconectador', 'P118': 'Cerrar Reconectador', 'P119': 'Abrir O.B.C.', 'P120': 'Cerrar O.B.C.',
            'P121': 'Suspensión Del Circuito', 'P122': 'Conexión Red Subterránea Nueva', 'P123': 'Reubicación Anclaje', 'P124': 'Reposición Anclaje',
            'P125': 'Encamisado De Línea', 'P126': 'Apertura De Huecos', 'P127': 'Contratista En La Red',
            'P300': 'Conexión Transformador Nuevo', 'P301': 'Montaje Desmontaje Equipo Adicional', 'P302': 'Ponchar Bajante Flojo', 'P303': 'Cambio De Pararrayos',
            'P304': 'Reposición Línea A Tierra', 'P305': 'Desmontaje De Transformador', 'P306': 'Montaje De Transformador', 'P307': 'Abrir Corta Circuito',
            'P308': 'Cerrar Corta Circuito', 'P309': 'Cambio De Cortacircuitos', 'P310': 'Mantenimiento De Transformador', 'P311': 'Contratista En Baja Tensión',
            'P312': 'Otras Causas',
            'P450': 'Mantenimiento Red Aérea', 'P451': 'Aislar Red De Baja Tensión', 'P452': 'Reubicación De Línea', 'P453': 'Retiro De Línea',
            'P454': 'Remodelación De Línea', 'P455': 'Colocación Separadores', 'P456': 'Retiro Poste De Baja Tensión', 'P457': 'Reubicación De Poste De Baja Tensión',
            'P458': 'Cambio De Poste De Baja Tensión', 'P459': 'Retiro De Anclaje', 'P460': 'Conexión Red Aérea Nueva', 'P461': 'Mantenimiento Red Subterránea',
            'P462': 'Conexión Red Subterránea Nueva', 'P463': 'Reparación Salida Transformador', 'P464': 'Remodelación Contratista', 'P465': 'Reubicación Anclaje',
            'P466': 'Reposición Anclaje', 'P467': 'Cambio De Acometida', 'P468': 'Encamisado De Línea', 'P469': 'Abrir Puente', 'P470': 'Cerrar Puente',
            'P471': 'Apertura De Huecos', 'P472': 'Contratista En La Red',
            'O200': 'Operaciones Para Localizar Daño', 'O201': 'Trabajos En Línea Viva', 'O202': 'Se Reviso Y No Se Encontró Daño',
            'O203': 'Trabajo En Alumbrado Publico', 'O204': 'Circuito Identificado Incorrecto', 'O205': 'Otras Causas En Baja Tensión', 'O206': 'Otras Causas Sin Especificar',
            'M001': 'Abrir Seccionador', 'M002': 'Cerrar Seccionador', 'M003': 'Abrir Transformador', 'M004': 'Cerrar Transformador',
            'M005': 'Abrir Seccionador Obc', 'M006': 'Cerrar Seccionador Obc', 'M007': 'Abrir Reconectador', 'M008': 'Cerrar Reconectador',
            'P501': 'Mto Modulo Transf 115/13,2 Kv.', 'P502': 'Mto Modulo Transf 115/34,5 Kv', 'P503': 'Mto Modulo Transf 34,5/ 13,2 Kv'
        };

        const descripcion = descripciones[codigo] || codigo;
        this.agregarCodigo('falla', codigo, descripcion);
    }

    // Base de datos IndexedDB
    async initDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open('OrdenesTrabajoDB', 1);
            
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                resolve();
            };
            
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                
                // Store para trabajos
                if (!db.objectStoreNames.contains('trabajos')) {
                    const store = db.createObjectStore('trabajos', { keyPath: 'id', autoIncrement: true });
                    store.createIndex('fechaCreacion', 'fechaCreacion', { unique: false });
                    store.createIndex('estado', 'estado', { unique: false });
                }
                
                // Store para fotos
                if (!db.objectStoreNames.contains('fotos')) {
                    const store = db.createObjectStore('fotos', { keyPath: 'id', autoIncrement: true });
                    store.createIndex('trabajoId', 'trabajoId', { unique: false });
                }
            };
        });
    }

    // Configurar event listeners
    setupEventListeners() {
        // Navegación de pestañas principales
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });

        // Navegación de formularios
        document.querySelectorAll('.form-tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchForm(e.target.dataset.form));
        });

        // Event listeners para botones principales
        document.getElementById('saveOrden').addEventListener('click', () => this.saveOrdenTrabajo());
        document.getElementById('savePermiso').addEventListener('click', () => this.savePermisoTrabajo());
        document.getElementById('saveTrabajo').addEventListener('click', () => this.saveTrabajoCompleto());
        document.getElementById('saveProfile').addEventListener('click', () => this.saveProfile());

        // Event listeners para fotos
        document.getElementById('addFotoAntes').addEventListener('click', () => this.selectPhotoMethod('antes'));
        document.getElementById('addFotoDurante').addEventListener('click', () => this.selectPhotoMethod('durante'));
        document.getElementById('addFotoDespues').addEventListener('click', () => this.selectPhotoMethod('despues'));
        document.getElementById('addFotoTransformadorAntiguo').addEventListener('click', () => this.selectPhotoMethod('transformador_antiguo'));
        document.getElementById('addFotoTransformadorNuevo').addEventListener('click', () => this.selectPhotoMethod('transformador_nuevo'));
        document.getElementById('addFotoPoste').addEventListener('click', () => this.selectPhotoMethod('poste'));

        // Event listener para tipo de activo
        document.getElementById('tipoActivo').addEventListener('change', (e) => this.toggleActivoSection(e.target.value));

        // Event listener para zona y circuitos
        document.getElementById('zona').addEventListener('change', (e) => this.updateCircuitsByZone(e.target.value));

        // Los event listeners para códigos de trabajo ahora se manejan dinámicamente

        // Los event listeners para códigos de falla se mantienen como select

        // Event listeners para validación de campos con opciones
        document.getElementById('municipio').addEventListener('blur', (e) => {
            this.validarCampoPermitido(e.target, 'municipio');
        });

        document.getElementById('coordinadorAsignado').addEventListener('blur', (e) => {
            this.validarCampoPermitido(e.target, 'coordinador');
        });

        document.getElementById('subestacion').addEventListener('blur', (e) => {
            this.validarCampoPermitido(e.target, 'subestacion');
        });

        document.getElementById('codigoEstructura').addEventListener('blur', (e) => {
            this.validarCampoPermitido(e.target, 'codigoEstructura');
        });



        // Event listeners para materiales
        document.getElementById('addMaterial').addEventListener('click', () => this.addMaterialField());

        // Event listener para códigos de trabajo
        document.getElementById('addCodigoTrabajo').addEventListener('click', () => this.addCodigoTrabajoField());

        // Event listener para búsqueda
        document.getElementById('searchInput').addEventListener('input', (e) => this.searchTrabajos(e.target.value));

        // Event listeners para modal de fotos
        document.querySelector('.close').addEventListener('click', () => this.closePhotoModal());
        document.getElementById('photoModal').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) this.closePhotoModal();
        });

        // Event listeners para export
        document.getElementById('exportBtn').addEventListener('click', () => this.exportCurrentTrabajo());
        document.getElementById('exportAll').addEventListener('click', () => this.exportAllTrabajos());
        document.getElementById('clearData').addEventListener('click', () => this.clearAllData());
        
        // Event listeners para exportar PDF
        document.getElementById('exportTrabajoPDF').addEventListener('click', () => {
            const trabajoData = this.getCurrentTrabajoData();
            this.exportarPDF(trabajoData);
        });
        document.getElementById('exportAll').addEventListener('click', () => this.exportarTodosPDF());

        // Event listeners para estado de conexión
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.updateStatusBar();
            this.syncData();
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
            this.updateStatusBar();
        });

        // Auto-guardar datos del perfil
        this.loadProfile();

        // Event listeners para códigos de trabajo - agregar automáticamente al campo descripción
        this.setupCodigoTrabajoListeners();

        // Event listeners para materiales - agregar automáticamente a la lista
        this.setupMaterialListeners();
    }

    // Función para agregar código automáticamente al campo descripción
    setupCodigoTrabajoListeners() {
        // Configurar para el campo inicial
        this.agregarEventListenersCampoCodigo();
        
        // Configurar cuando se agreguen nuevos campos dinámicamente
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === Node.ELEMENT_NODE && node.classList.contains('codigo-trabajo-item')) {
                        this.agregarEventListenersCampoCodigo(node);
                    }
                });
            });
        });
        
        observer.observe(document.getElementById('codigosTrabajoContainer'), {
            childList: true,
            subtree: true
        });
    }

    agregarEventListenersCampoCodigo(container = document) {
        const codigoInputs = container.querySelectorAll('input[name*="[codigo]"]');
        codigoInputs.forEach(input => {
            // Eliminar listeners previos para evitar duplicados
            input.removeEventListener('change', this.handleCodigoSeleccionado);
            input.removeEventListener('blur', this.handleCodigoSeleccionado);
            
            // Agregar nuevos listeners
            input.addEventListener('change', (e) => this.handleCodigoSeleccionado(e));
            input.addEventListener('blur', (e) => this.handleCodigoSeleccionado(e));
        });
    }

    handleCodigoSeleccionado(e) {
        const codigoSeleccionado = e.target.value.trim();
        if (!codigoSeleccionado) return;

        // Extraer descripción del datalist
        const descripcion = this.extraerDescripcionCodigo(codigoSeleccionado);
        if (!descripcion) return;

        // Agregar al campo descripción
        this.agregarACampoDescripcion(codigoSeleccionado, descripcion);

        // Limpiar el campo para permitir nuevo código
        setTimeout(() => {
            e.target.value = '';
            e.target.focus();
        }, 100);
    }

    extraerDescripcionCodigo(codigo) {
        const datalist = document.getElementById('codigosTrabajoList');
        if (!datalist) return null;
        
        const options = datalist.querySelectorAll('option');
        for (let option of options) {
            if (option.value === codigo) {
                return option.textContent;
            }
        }
        return null;
    }

    agregarACampoDescripcion(codigo, descripcionCompleta) {
        const campoDescripcion = document.getElementById('descripcionTrabajos');
        if (!campoDescripcion) return;

        let textoActual = campoDescripcion.value.trim();
        let nuevoTexto;

        if (textoActual === '') {
            nuevoTexto = `• ${descripcionCompleta}`;
        } else {
            nuevoTexto = textoActual + `\n• ${descripcionCompleta}`;
        }

        campoDescripcion.value = nuevoTexto;
        
        // Disparar evento de cambio para auto-guardado si está implementado
        campoDescripcion.dispatchEvent(new Event('change', { bubbles: true }));
    }

    // ================================
    // FUNCIONES PARA MATERIALES
    // ================================

    // Configurar event listeners para campos de materiales
    setupMaterialListeners() {
        const materialInputs = document.querySelectorAll('#materialesContainer input[name*="[codigo]"]');
        materialInputs.forEach(input => {
            input.removeEventListener('blur', this.handleMaterialSeleccionado.bind(this));
            input.addEventListener('blur', this.handleMaterialSeleccionado.bind(this));
        });

        // Configurar listeners para campos existentes
        this.configurarListenersMaterialesExistentes();
    }

    // Configurar listeners para materiales ya existentes en el DOM
    configurarListenersMaterialesExistentes() {
        const materialItems = document.querySelectorAll('.material-item');
        materialItems.forEach(item => {
            const codigoInput = item.querySelector('input[name*="[codigo]"]');
            const cantidadInput = item.querySelector('input[name*="[cantidad]"]');
            const tipoSelect = item.querySelector('select[name*="[tipo]"]');
            const materialInput = item.querySelector('input[name*="[nombre]"]');

            if (codigoInput && !codigoInput.hasAttribute('data-listener-setup')) {
                codigoInput.addEventListener('blur', this.handleMaterialSeleccionado.bind(this));
                codigoInput.setAttribute('data-listener-setup', 'true');
            }

            // Event listeners para actualización en tiempo real
            if (cantidadInput) {
                cantidadInput.removeEventListener('input', this.actualizarMaterialEnLista.bind(this));
                cantidadInput.addEventListener('input', this.actualizarMaterialEnLista.bind(this));
            }

            if (tipoSelect) {
                tipoSelect.removeEventListener('change', this.actualizarMaterialEnLista.bind(this));
                tipoSelect.addEventListener('change', this.actualizarMaterialEnLista.bind(this));
            }
        });
    }

    // Manejar selección de material
    handleMaterialSeleccionado(event) {
        const input = event.target;
        const codigo = input.value.trim();
        
        if (!codigo) return;

        const materialItem = input.closest('.material-item');
        const materialInput = materialItem.querySelector('input[name*="[nombre]"]');
        const cantidadInput = materialItem.querySelector('input[name*="[cantidad]"]');
        const tipoSelect = materialItem.querySelector('select[name*="[tipo]"]');

        const nombreMaterial = materialInput ? materialInput.value.trim() : '';
        const cantidad = cantidadInput ? cantidadInput.value.trim() : '1';
        const tipo = tipoSelect ? tipoSelect.value : 'Unidades';

        if (nombreMaterial) {
            this.agregarMaterialALista(codigo, nombreMaterial, cantidad, tipo, materialItem);
        }

        // Limpiar el input después de agregar
        setTimeout(() => {
            input.value = '';
        }, 100);
    }

    // Agregar material a la lista de seleccionados
    agregarMaterialALista(codigo, nombre, cantidad, tipo, materialItem) {
        const listaContainer = document.getElementById('listaMaterialesSeleccionados');
        const placeholder = listaContainer.querySelector('.placeholder');
        
        // Remover placeholder si existe
        if (placeholder) {
            placeholder.remove();
        }

        // Verificar si ya existe este material
        const materialId = `material-${codigo}-${Date.now()}`;
        const existeMaterial = Array.from(listaContainer.querySelectorAll('.material-seleccionado'))
            .some(item => {
                const itemCodigo = item.querySelector('.material-codigo').textContent.replace(/^• /, '');
                const itemNombre = item.querySelector('.material-nombre').textContent;
                return itemCodigo === codigo && itemNombre === nombre;
            });

        if (existeMaterial) {
            // Material ya existe, actualizar cantidad
            const materialExistente = Array.from(listaContainer.querySelectorAll('.material-seleccionado'))
                .find(item => {
                    const itemCodigo = item.querySelector('.material-codigo').textContent.replace(/^• /, '');
                    const itemNombre = item.querySelector('.material-nombre').textContent;
                    return itemCodigo === codigo && itemNombre === nombre;
                });

            const cantidadActual = parseInt(materialExistente.querySelector('.material-cantidad').textContent) || 0;
            const cantidadNueva = cantidadActual + parseInt(cantidad);
            materialExistente.querySelector('.material-cantidad').textContent = `${cantidadNueva} ${tipo}`;
            return;
        }

        // Crear nuevo elemento de material
        const materialElement = document.createElement('div');
        materialElement.className = 'material-seleccionado';
        materialElement.setAttribute('data-material-id', materialId);
        materialElement.innerHTML = `
            <div class="material-info">
                <span class="material-bullet">•</span>
                <div class="material-detalle">
                    <div class="material-codigo">${codigo}</div>
                    <div class="material-nombre">${nombre}</div>
                </div>
            </div>
            <div class="material-cantidad">${cantidad} ${tipo}</div>
            <button type="button" class="btn-remover-material" onclick="trabajoManager.removerMaterialDeLista('${materialId}')">
                ×
            </button>
        `;

        listaContainer.appendChild(materialElement);
        this.actualizarEstadoListaMateriales();
    }

    // Remover material de la lista
    removerMaterialDeLista(materialId) {
        const materialElement = document.querySelector(`[data-material-id="${materialId}"]`);
        if (materialElement) {
            materialElement.remove();
            this.actualizarEstadoListaMateriales();
        }
    }

    // Actualizar estado visual de la lista
    actualizarEstadoListaMateriales() {
        const listaContainer = document.getElementById('listaMaterialesSeleccionados');
        const materiales = listaContainer.querySelectorAll('.material-seleccionado');
        
        if (materiales.length === 0) {
            listaContainer.innerHTML = '<p class="placeholder">No hay materiales seleccionados</p>';
            listaContainer.classList.add('lista-materiales-vacia');
            listaContainer.classList.remove('lista-materiales-con-items');
        } else {
            listaContainer.classList.remove('lista-materiales-vacia');
            listaContainer.classList.add('lista-materiales-con-items');
        }
    }

    // Actualizar material específico en la lista
    actualizarMaterialEnLista(event) {
        const input = event.target;
        const materialItem = input.closest('.material-item');
        
        // Obtener todos los datos del material
        const codigoInput = materialItem.querySelector('input[name*="[codigo]"]');
        const materialInput = materialItem.querySelector('input[name*="[nombre]"]');
        const cantidadInput = materialItem.querySelector('input[name*="[cantidad]"]');
        const tipoSelect = materialItem.querySelector('select[name*="[tipo]"]');

        if (!codigoInput || !materialInput) return;

        const codigo = codigoInput.value.trim();
        const nombre = materialInput.value.trim();
        const cantidad = cantidadInput ? cantidadInput.value.trim() : '1';
        const tipo = tipoSelect ? tipoSelect.value : 'Unidades';

        // Buscar y actualizar en la lista
        const materialesEnLista = document.querySelectorAll('.material-seleccionado');
        materialesEnLista.forEach(item => {
            const itemCodigo = item.querySelector('.material-codigo').textContent.replace(/^• /, '');
            const itemNombre = item.querySelector('.material-nombre').textContent;
            
            if (itemCodigo === codigo && itemNombre === nombre) {
                item.querySelector('.material-cantidad').textContent = `${cantidad} ${tipo}`;
            }
        });
    }

    // Cambiar pestañas principales
    switchTab(tabName) {
        // Actualizar botones de navegación
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Mostrar contenido correspondiente
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        document.getElementById(`${tabName}Tab`).classList.add('active');

        // Cargar datos específicos de cada pestaña
        if (tabName === 'historial') {
            this.loadTrabajos();
        }
    }

    // Cambiar formularios
    switchForm(formName) {
        document.querySelectorAll('.form-tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-form="${formName}"]`).classList.add('active');

        document.querySelectorAll('.form-section').forEach(section => section.classList.remove('active'));
        document.getElementById(`${formName}Form`).classList.add('active');
    }

    // Capturar foto con GPS
    // Seleccionar método de foto (tomar o seleccionar de galería)
    selectPhotoMethod(type) {
        const method = confirm('¿Desea tomar una foto nueva o seleccionar de la galería?\n\nAceptar = Tomar foto\nCancelar = Seleccionar de galería');
        
        if (method) {
            this.capturePhoto(type);
        } else {
            this.selectFromGallery(type);
        }
    }

    // Seleccionar foto de la galería
    selectFromGallery(type) {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                this.processSelectedImage(file, type);
            }
        };
        input.click();
    }

    // Procesar imagen seleccionada de la galería
    async processSelectedImage(file, type) {
        try {
            // Crear FileReader para convertir a base64
            const reader = new FileReader();
            reader.onload = (e) => {
                const imageData = {
                    id: Date.now(),
                    type: type,
                    timestamp: new Date().toISOString(),
                    imageData: e.target.result,
                    source: 'gallery',
                    location: null // Podríamos agregar geolocalización si es necesario
                };
                
                this.savePhoto(imageData);
                this.addPhotoToGrid(imageData, type);
            };
            reader.readAsDataURL(file);
        } catch (error) {
            console.error('Error al procesar imagen:', error);
            alert('Error al procesar la imagen seleccionada');
        }
    }

    async capturePhoto(type) {
        try {
            // Verificar permisos de cámara
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: { facingMode: 'environment' } // Cámara trasera
            });
            
            // Crear video para preview
            const video = document.createElement('video');
            video.srcObject = stream;
            video.play();
            
            // Mostrar overlay de captura
            this.showCaptureOverlay(video, type, stream);
            
        } catch (error) {
            console.error('Error al acceder a la cámara:', error);
            alert('No se pudo acceder a la cámara. Verifique los permisos.');
        }
    }

    // Mostrar overlay de captura
    showCaptureOverlay(video, type, stream) {
        const overlay = document.createElement('div');
        overlay.className = 'capture-overlay';
        overlay.innerHTML = `
            <div class="capture-container">
                <video autoplay class="capture-video"></video>
                <div class="capture-controls">
                    <button class="capture-btn" id="takePhoto">📷</button>
                    <button class="capture-btn" id="cancelCapture">❌</button>
                </div>
                <div class="capture-info">
                    <span>Tomando foto para: ${this.getTypeLabel(type)}</span>
                </div>
            </div>
        `;

        // Agregar estilos del overlay
        const style = document.createElement('style');
        style.textContent = `
            .capture-overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: black;
                z-index: 2000;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .capture-container {
                width: 100%;
                height: 100%;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
            }
            .capture-video {
                width: 100%;
                height: 70%;
                object-fit: cover;
            }
            .capture-controls {
                display: flex;
                gap: 20px;
                margin: 20px 0;
            }
            .capture-btn {
                width: 60px;
                height: 60px;
                border-radius: 50%;
                border: none;
                font-size: 24px;
                cursor: pointer;
                transition: all 0.2s ease;
            }
            .capture-btn:hover {
                transform: scale(1.1);
            }
            .capture-info {
                color: white;
                font-size: 16px;
                text-align: center;
            }
        `;
        document.head.appendChild(style);

        document.body.appendChild(overlay);

        // Configurar video
        overlay.querySelector('.capture-video').srcObject = stream;

        // Event listeners
        overlay.querySelector('#takePhoto').addEventListener('click', async () => {
            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(video, 0, 0);
            
            // Obtener coordenadas GPS
            const coords = await this.getCurrentLocation();
            
            // Convertir a blob
            canvas.toBlob((blob) => {
                this.savePhoto(blob, type, coords);
                this.closeCaptureOverlay(overlay, stream);
            }, 'image/jpeg', 0.8);
        });

        overlay.querySelector('#cancelCapture').addEventListener('click', () => {
            this.closeCaptureOverlay(overlay, stream);
        });
    }

    // Cerrar overlay de captura
    closeCaptureOverlay(overlay, stream) {
        // Detener stream de video
        stream.getTracks().forEach(track => track.stop());
        
        // Remover overlay
        overlay.remove();
    }

    // Obtener coordenadas GPS actuales
    async getCurrentLocation() {
        return new Promise((resolve) => {
            if (!navigator.geolocation) {
                resolve(null);
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    resolve({
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                        accuracy: position.coords.accuracy
                    });
                },
                (error) => {
                    console.error('Error al obtener ubicación:', error);
                    resolve(null);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 60000
                }
            );
        });
    }

    // Guardar foto
    async savePhoto(blob, type, coords) {
        try {
            const photo = {
                id: Date.now(),
                blob: blob,
                type: type,
                coords: coords,
                timestamp: new Date().toISOString(),
                trabajoId: this.trabajoActual?.id || null
            };

            // Guardar en IndexedDB
            await this.saveToDB('fotos', photo);

            // Mostrar en la interfaz
            this.addPhotoToGrid(photo);

            // Actualizar trabajo actual si existe
            if (this.trabajoActual) {
                if (!this.trabajoActual.fotos) {
                    this.trabajoActual.fotos = [];
                }
                this.trabajoActual.fotos.push(photo);
            }

        } catch (error) {
            console.error('Error al guardar foto:', error);
            alert('Error al guardar la foto');
        }
    }

    // Agregar foto a la grilla
    addPhotoToGrid(photo) {
        const gridMap = {
            'antes': 'fotosAntes',
            'durante': 'fotosDurante',
            'despues': 'fotosDespues',
            'transformador_antiguo': 'fotosTransformadorAntiguo',
            'transformador_nuevo': 'fotosTransformadorNuevo',
            'poste': 'fotosPoste'
        };

        const gridId = gridMap[photo.type];
        if (!gridId) return;

        const grid = document.getElementById(gridId);
        const photoCard = document.createElement('div');
        photoCard.className = 'photo-card';
        
        // Crear URL de la imagen
        const imageUrl = URL.createObjectURL(photo.blob);
        
        photoCard.innerHTML = `
            <img src="${imageUrl}" alt="Foto ${photo.type}">
            <div class="photo-overlay">
                <div class="gps-info">
                    <span class="gps-icon">📍</span>
                    <span>${photo.coords ? `${photo.coords.latitude.toFixed(6)}, ${photo.coords.longitude.toFixed(6)}` : 'Sin GPS'}</span>
                </div>
                <div class="timestamp-info">
                    <span class="time-icon">🕒</span>
                    <span>${new Date(photo.timestamp).toLocaleString()}</span>
                </div>
            </div>
        `;

        // Event listener para ver foto
        photoCard.addEventListener('click', () => this.showPhotoModal(imageUrl, photo));

        // Insertar antes del botón "agregar foto"
        const addButton = grid.querySelector('.add-photo');
        if (addButton) {
            grid.insertBefore(photoCard, addButton);
        } else {
            grid.appendChild(photoCard);
        }
    }

    // Mostrar modal de foto
    showPhotoModal(imageUrl, photo) {
        const modal = document.getElementById('photoModal');
        const modalImg = document.getElementById('modalPhoto');
        const photoGPS = document.getElementById('photoGPS');
        const photoTimestamp = document.getElementById('photoTimestamp');

        modalImg.src = imageUrl;
        photoGPS.textContent = photo.coords ? 
            `Coordenadas: ${photo.coords.latitude.toFixed(6)}, ${photo.coords.longitude.toFixed(6)}` : 
            'Coordenadas: No disponibles';
        photoTimestamp.textContent = `Fecha: ${new Date(photo.timestamp).toLocaleString()}`;

        modal.style.display = 'block';
    }

    // Cerrar modal de foto
    closePhotoModal() {
        document.getElementById('photoModal').style.display = 'none';
    }

    // Guardar orden de trabajo
    async saveOrdenTrabajo() {
        const formData = this.getFormData('ordenForm');
        
        // Validar campos obligatorios básicos
        if (!this.validateForm(formData, ['tipoEvento', 'zona', 'circuito'])) {
            alert('Por favor complete los campos obligatorios (Tipo de Evento, Zona, Circuito)');
            return;
        }

        // Validar que al menos uno de los códigos esté seleccionado (opcional)
        if (!formData.codigoTrabajo && !formData.codigoFalla) {
            if (!confirm('¿Desea continuar sin seleccionar código de trabajo ni código de falla?')) {
                return;
            }
        }

        if (!this.trabajoActual) {
            this.trabajoActual = {
                fechaCreacion: new Date().toISOString(),
                estado: 'en_progreso',
                usuario: this.getUserProfile()
            };
        }

        this.trabajoActual.ordenTrabajo = formData;
        this.trabajoActual.estado = 'orden_completa';

        await this.saveTrabajo();
        alert('Orden de trabajo guardada exitosamente');
    }

    // Guardar permiso de trabajo
    async savePermisoTrabajo() {
        const formData = this.getFormData('permisoForm');
        
        if (!this.trabajoActual) {
            alert('Primero debe guardar la orden de trabajo');
            return;
        }

        this.trabajoActual.permisoTrabajo = formData;
        this.trabajoActual.estado = 'permiso_completo';

        await this.saveTrabajo();
        alert('Permiso de trabajo guardado exitosamente');
    }

    // Guardar trabajo completo
    async saveTrabajoCompleto() {
        if (!this.trabajoActual) {
            alert('No hay trabajo en progreso');
            return;
        }

        if (!this.trabajoActual.ordenTrabajo) {
            alert('Debe completar la orden de trabajo primero');
            return;
        }

        this.trabajoActual.estado = 'completado';
        this.trabajoActual.fechaFinal = new Date().toISOString();

        await this.saveTrabajo();
        alert('Trabajo completado y guardado exitosamente');
        
        // Limpiar formulario para nuevo trabajo
        this.resetForms();
        this.trabajoActual = null;
    }

    // Guardar trabajo en base de datos
    async saveTrabajo() {
        if (!this.trabajoActual.id) {
            this.trabajoActual.id = Date.now();
        }

        await this.saveToDB('trabajos', this.trabajoActual);
        this.loadTrabajos();
    }

    // Cargar trabajos
    async loadTrabajos() {
        try {
            const trabajos = await this.getAllFromDB('trabajos');
            this.trabajos = trabajos.sort((a, b) => new Date(b.fechaCreacion) - new Date(a.fechaCreacion));
            this.renderTrabajosList();
        } catch (error) {
            console.error('Error al cargar trabajos:', error);
        }
    }

    // Renderizar lista de trabajos
    renderTrabajosList() {
        const container = document.getElementById('trabajosList');
        
        if (this.trabajos.length === 0) {
            container.innerHTML = `
                <div class="no-trabajos">
                    <p>No hay trabajos registrados</p>
                    <button class="btn-primary" onclick="app.switchTab('nuevo')">Crear Primer Trabajo</button>
                </div>
            `;
            return;
        }

        container.innerHTML = this.trabajos.map(trabajo => `
            <div class="trabajo-item" onclick="app.viewTrabajo(${trabajo.id})">
                <div class="trabajo-header">
                    <h3 class="trabajo-title">${trabajo.ordenTrabajo?.descripcionTrabajos || 'Sin descripción'}</h3>
                    <span class="trabajo-status ${trabajo.estado}">${this.getStatusLabel(trabajo.estado)}</span>
                </div>
                <div class="trabajo-meta">
                    <span>📅 ${new Date(trabajo.fechaCreacion).toLocaleDateString()}</span>
                    <span>📍 ${trabajo.ordenTrabajo?.municipio || 'Sin municipio'}</span>
                    <span>⚡ ${trabajo.ordenTrabajo?.circuito || 'Sin circuito'}</span>
                </div>
                <div class="trabajo-desc">
                    ${trabajo.ordenTrabajo?.observaciones || 'Sin observaciones'}
                </div>
                <div class="trabajo-actions">
                    <button class="btn-small btn-pdf-export" onclick="event.stopPropagation(); app.exportarPDF(app.trabajos.find(t => t.id === ${trabajo.id}))">📄 PDF</button>
                    <button class="btn-small" onclick="event.stopPropagation(); app.exportTrabajo(${trabajo.id})">📊 Datos</button>
                    <button class="btn-small" onclick="event.stopPropagation(); app.editTrabajo(${trabajo.id})">✏️ Editar</button>
                    <button class="btn-small" onclick="event.stopPropagation(); app.deleteTrabajo(${trabajo.id})">🗑️ Eliminar</button>
                </div>
            </div>
        `).join('');
    }

    // Ver trabajo
    viewTrabajo(id) {
        const trabajo = this.trabajos.find(t => t.id === id);
        if (trabajo) {
            this.trabajoActual = trabajo;
            this.populateForms(trabajo);
            this.switchTab('nuevo');
            this.switchForm('orden');
        }
    }

    // Editar trabajo
    editTrabajo(id) {
        this.viewTrabajo(id);
    }

    // Eliminar trabajo
    async deleteTrabajo(id) {
        if (confirm('¿Está seguro de que desea eliminar este trabajo?')) {
            try {
                await this.deleteFromDB('trabajos', id);
                this.trabajos = this.trabajos.filter(t => t.id !== id);
                this.renderTrabajosList();
                alert('Trabajo eliminado exitosamente');
            } catch (error) {
                console.error('Error al eliminar trabajo:', error);
                alert('Error al eliminar el trabajo');
            }
        }
    }

    // Buscar trabajos
    searchTrabajos(query) {
        const filtered = this.trabajos.filter(trabajo => {
            const searchText = query.toLowerCase();
            return (
                trabajo.ordenTrabajo?.descripcionTrabajos?.toLowerCase().includes(searchText) ||
                trabajo.ordenTrabajo?.municipio?.toLowerCase().includes(searchText) ||
                trabajo.ordenTrabajo?.circuito?.toLowerCase().includes(searchText)
            );
        });

        this.renderFilteredTrabajos(filtered);
    }

    // Exportar trabajo actual
    exportCurrentTrabajo() {
        if (!this.trabajoActual) {
            alert('No hay trabajo para exportar');
            return;
        }
        this.generatePDF(this.trabajoActual);
    }

    // Exportar trabajo específico
    exportTrabajo(id) {
        const trabajo = this.trabajos.find(t => t.id === id);
        if (trabajo) {
            this.generatePDF(trabajo);
        }
    }

    // Exportar todos los trabajos
    exportAllTrabajos() {
        if (this.trabajos.length === 0) {
            alert('No hay trabajos para exportar');
            return;
        }
        
        // Crear un PDF compilado con todos los trabajos
        this.generateCombinedPDF();
    }

    // Generar PDF
    generatePDF(trabajo) {
        // Por simplicidad, crear un enlace de descarga con los datos
        const data = {
            trabajo: trabajo,
            fecha: new Date().toLocaleString(),
            empresa: 'Centrales Eléctricas de Nariño S.A.E.S.P.'
        };

        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `trabajo_${trabajo.id}_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
    }

    // Limpiar todos los datos
    async clearAllData() {
        if (confirm('¿Está seguro de que desea eliminar todos los datos? Esta acción no se puede deshacer.')) {
            try {
                await this.clearDB();
                this.trabajos = [];
                this.renderTrabajosList();
                this.resetForms();
                alert('Todos los datos han sido eliminados');
            } catch (error) {
                console.error('Error al limpiar datos:', error);
                alert('Error al limpiar los datos');
            }
        }
    }

    // Sincronizar datos
    async syncData() {
        if (!this.isOnline) return;
        
        try {
            // Aquí se implementaría la sincronización con el servidor
            // Por ahora, solo actualizamos el estado
            this.updateStatusBar();
        } catch (error) {
            console.error('Error al sincronizar datos:', error);
        }
    }

    // Actualizar barra de estado
    updateStatusBar() {
        const statusText = document.getElementById('statusText');
        const syncIcon = document.getElementById('syncIcon');
        
        if (this.isOnline) {
            statusText.textContent = 'Sincronizado';
            syncIcon.textContent = '✓';
            syncIcon.className = 'sync-icon success';
        } else {
            statusText.textContent = 'Modo Offline';
            syncIcon.textContent = '☁';
            syncIcon.className = 'sync-icon warning';
        }
    }

    // Verificar instalación PWA
    checkPWAInstall() {
        let deferredPrompt;
        
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            this.showInstallButton(deferredPrompt);
        });
    }

    // Mostrar botón de instalación
    showInstallButton(deferredPrompt) {
        // Implementar lógica de instalación PWA
        console.log('PWA se puede instalar');
    }

    // Funciones auxiliares
    getFormData(formId) {
        const form = document.getElementById(formId);
        const formData = new FormData(form);
        const data = {};
        
        for (let [key, value] of formData.entries()) {
            if (key.includes('[')) {
                // Manejar arrays (como materiales)
                const [arrayName, index, field] = key.replace(/\]/g, '').split('[');
                if (!data[arrayName]) data[arrayName] = [];
                if (!data[arrayName][index]) data[arrayName][index] = {};
                data[arrayName][index][field] = value;
            } else {
                data[key] = value;
            }
        }
        
        return data;
    }

    populateForms(trabajo) {
        if (trabajo.ordenTrabajo) {
            this.populateForm('ordenForm', trabajo.ordenTrabajo);
        }
        if (trabajo.permisoTrabajo) {
            this.populateForm('permisoForm', trabajo.permisoTrabajo);
        }
        
        // Cargar códigos seleccionados si existen
        if (trabajo.codigosSeleccionados) {
            this.codigosSeleccionados = trabajo.codigosSeleccionados;
            this.actualizarVisualizacionCodigos();
        }
    }

    populateForm(formId, data) {
        const form = document.getElementById(formId);
        Object.keys(data).forEach(key => {
            const element = form.querySelector(`[name="${key}"]`);
            if (element) {
                if (element.type === 'checkbox') {
                    element.checked = data[key];
                } else {
                    element.value = data[key];
                }
            }
        });
    }

    resetForms() {
        document.querySelectorAll('form').forEach(form => form.reset());
        
        // Limpiar códigos seleccionados
        this.codigosSeleccionados = [];
        this.actualizarVisualizacionCodigos();
        
        // Limpiar grillas de fotos
        const photoGrids = ['fotosAntes', 'fotosDurante', 'fotosDespues', 'fotosTransformadorAntiguo', 'fotosTransformadorNuevo', 'fotosPoste'];
        photoGrids.forEach(gridId => {
            const grid = document.getElementById(gridId);
            if (grid) {
                const photos = grid.querySelectorAll('.photo-card:not(.add-photo)');
                photos.forEach(photo => photo.remove());
            }
        });
    }

    addMaterialField() {
        const container = document.getElementById('materialesContainer');
        const index = container.children.length;
        
        const materialDiv = document.createElement('div');
        materialDiv.className = 'material-item';
        materialDiv.innerHTML = `
            <div class="form-row">
                <div class="form-field">
                    <label>Código Art.</label>
                    <input type="text" name="materiales[${index}][codigo]" list="codigosMaterialesList" placeholder="Escribir o seleccionar código..." required>
                </div>
                <div class="form-field">
                    <label>Material</label>
                    <input type="text" name="materiales[${index}][nombre]" list="nombresMaterialesList" placeholder="Escribir o seleccionar material..." required>
                </div>
                <div class="form-field">
                    <label>Cantidad</label>
                    <input type="number" name="materiales[${index}][cantidad]" placeholder="0">
                </div>
                <div class="form-field">
                    <label>Tipo</label>
                    <select name="materiales[${index}][tipo]" class="form-select">
                        <option value="Unidades">Unidades</option>
                        <option value="Metros">Metros</option>
                    </select>
                </div>
                <div class="form-field">
                    <label>&nbsp;</label>
                    <button type="button" class="btn-small btn-danger" onclick="this.closest('.material-item').remove()">Eliminar</button>
                </div>
            </div>
        `;
        
        container.appendChild(materialDiv);
        
        // Configurar event listeners para el nuevo material
        this.configurarEventListenersMaterial(materialDiv, index);
        
        // Scroll hacia el nuevo elemento
        materialDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    // Configurar event listeners para un material específico
    configurarEventListenersMaterial(materialDiv, index) {
        const codigoInput = materialDiv.querySelector(`input[name="materiales[${index}][codigo]"]`);
        const nombreInput = materialDiv.querySelector(`input[name="materiales[${index}][nombre]"]`);
        const cantidadInput = materialDiv.querySelector(`input[name="materiales[${index}][cantidad]"]`);
        const tipoSelect = materialDiv.querySelector(`select[name="materiales[${index}][tipo]"]`);
        
        // Event listener para selección de material (código)
        if (codigoInput) {
            codigoInput.addEventListener('blur', (e) => {
                // Validar contra códigos de materiales
                const valor = e.target.value.trim();
                if (valor && !this.validCodigosMateriales.some(cod => 
                    cod.toLowerCase() === valor.toLowerCase())) {
                    this.mostrarErrorValidacion(e.target, `El código "${valor}" no está en la lista de códigos de material permitidos`);
                    e.target.value = '';
                } else if (valor) {
                    const matchedValue = this.validCodigosMateriales.find(cod => 
                        cod.toLowerCase() === valor.toLowerCase());
                    if (matchedValue) e.target.value = matchedValue;
                    
                    // Agregar a la lista automáticamente si el material tiene nombre
                    const materialNombre = nombreInput ? nombreInput.value.trim() : '';
                    const cantidad = cantidadInput ? cantidadInput.value.trim() || '1' : '1';
                    const tipo = tipoSelect ? tipoSelect.value : 'Unidades';
                    
                    if (materialNombre) {
                        this.agregarMaterialALista(matchedValue, materialNombre, cantidad, tipo, materialDiv);
                    }
                    
                    // Limpiar el input después de procesar
                    setTimeout(() => {
                        e.target.value = '';
                    }, 100);
                }
            });
        }
        
        // Event listener para nombre de material
        if (nombreInput) {
            nombreInput.addEventListener('blur', (e) => {
                // Validar contra nombres de materiales
                const valor = e.target.value.trim();
                if (valor && !this.validNombresMateriales.some(nom => 
                    nom.toLowerCase() === valor.toLowerCase())) {
                    this.mostrarErrorValidacion(e.target, `El material "${valor}" no está en la lista de materiales permitidos`);
                    e.target.value = '';
                } else if (valor) {
                    const matchedValue = this.validNombresMateriales.find(nom => 
                        nom.toLowerCase() === valor.toLowerCase());
                    if (matchedValue) e.target.value = matchedValue;
                    
                    // Agregar a la lista automáticamente si hay código
                    const materialCodigo = codigoInput ? codigoInput.value.trim() : '';
                    const cantidad = cantidadInput ? cantidadInput.value.trim() || '1' : '1';
                    const tipo = tipoSelect ? tipoSelect.value : 'Unidades';
                    
                    if (materialCodigo) {
                        this.agregarMaterialALista(materialCodigo, matchedValue, cantidad, tipo, materialDiv);
                    }
                    
                    // Limpiar el input después de procesar
                    setTimeout(() => {
                        e.target.value = '';
                    }, 100);
                }
            });
        }
        
        // Event listeners para actualización en tiempo real
        if (cantidadInput) {
            cantidadInput.addEventListener('input', this.actualizarMaterialEnLista.bind(this));
        }
        
        if (tipoSelect) {
            tipoSelect.addEventListener('change', this.actualizarMaterialEnLista.bind(this));
        }
    }

    addCodigoTrabajoField() {
        const container = document.getElementById('codigosTrabajoContainer');
        const index = container.children.length;
        
        const codigoDiv = document.createElement('div');
        codigoDiv.className = 'codigo-trabajo-item';
        codigoDiv.innerHTML = `
            <div class="form-row">
                <div class="form-field" style="flex: 1;">
                    <label>Código de Trabajo</label>
                    <input type="text" name="codigosTrabajo[${index}][codigo]" list="codigosTrabajoList" placeholder="Escribir o seleccionar código..." required>
                </div>
            </div>
        `;
        
        container.appendChild(codigoDiv);
        
        // Agregar event listeners para el nuevo campo
        this.agregarEventListenersCampoCodigo(codigoDiv);
        
        // Agregar botón de eliminar dinámicamente
        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'remove-codigo-trabajo';
        removeBtn.innerHTML = '×';
        removeBtn.title = 'Eliminar código de trabajo';
        removeBtn.addEventListener('click', () => {
            codigoDiv.remove();
            // Actualizar índices de los demás campos
            this.actualizarIndicesCodigosTrabajo();
        });
        
        codigoDiv.appendChild(removeBtn);
        
        // Scroll hacia el nuevo elemento
        codigoDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    actualizarIndicesCodigosTrabajo() {
        const container = document.getElementById('codigosTrabajoContainer');
        const items = container.querySelectorAll('.codigo-trabajo-item');
        
        items.forEach((item, index) => {
            const codigoInput = item.querySelector(`input[name*="codigo"]`);
            const descripcionTextarea = item.querySelector(`textarea[name*="descripcion"]`);
            
            if (codigoInput) {
                codigoInput.name = `codigosTrabajo[${index}][codigo]`;
            }
            if (descripcionTextarea) {
                descripcionTextarea.name = `codigosTrabajo[${index}][descripcion]`;
            }
        });
    }

    toggleActivoSection(tipo) {
        const transformadorSection = document.getElementById('transformadorSection');
        const posteSection = document.getElementById('posteSection');
        
        transformadorSection.style.display = tipo === 'transformador' ? 'block' : 'none';
        posteSection.style.display = tipo === 'poste' ? 'block' : 'none';
    }

    getTypeLabel(type) {
        const labels = {
            'antes': 'Antes del Trabajo',
            'durante': 'Durante el Trabajo',
            'despues': 'Después del Trabajo',
            'transformador_antiguo': 'Transformador Anterior',
            'transformador_nuevo': 'Transformador Nuevo',
            'poste': 'Poste'
        };
        return labels[type] || type;
    }

    getStatusLabel(estado) {
        const labels = {
            'en_progreso': 'En Progreso',
            'orden_completa': 'Orden Completa',
            'permiso_completo': 'Permiso Completo',
            'completado': 'Completado'
        };
        return labels[estado] || estado;
    }

    validateForm(data, requiredFields) {
        return requiredFields.every(field => data[field] && data[field].trim() !== '');
    }

    // Gestión del perfil de usuario
    getUserProfile() {
        return {
            nombre: document.getElementById('nombreUsuario')?.value || 'Usuario',
            cedula: document.getElementById('cedulaUsuario')?.value || '',
            empresa: document.getElementById('empresaUsuario')?.value || 'Centrales Eléctricas de Nariño S.A.E.S.P.',
            cargo: document.getElementById('cargoUsuario')?.value || ''
        };
    }

    saveProfile() {
        const profile = {
            nombre: document.getElementById('nombreUsuario').value,
            cedula: document.getElementById('cedulaUsuario').value,
            empresa: document.getElementById('empresaUsuario').value,
            cargo: document.getElementById('cargoUsuario').value
        };
        
        localStorage.setItem('userProfile', JSON.stringify(profile));
        alert('Perfil guardado exitosamente');
    }

    loadProfile() {
        const profile = localStorage.getItem('userProfile');
        if (profile) {
            const data = JSON.parse(profile);
            document.getElementById('nombreUsuario').value = data.nombre || '';
            document.getElementById('cedulaUsuario').value = data.cedula || '';
            document.getElementById('empresaUsuario').value = data.empresa || 'Centrales Eléctricas de Nariño S.A.E.S.P.';
            document.getElementById('cargoUsuario').value = data.cargo || '';
        }
    }

    // Función para exportar trabajo a PDF
    async exportarPDF(trabajo) {
        if (!trabajo) {
            alert('No hay trabajo para exportar');
            return;
        }

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF('p', 'mm', 'a4');
        
        // Configuración de fuentes y colores
        doc.setFont('helvetica');
        doc.setFontSize(10);
        
        // Título principal
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('ORDEN DE TRABAJO DISTRIBUIDOR PROGRAMADO', 105, 20, { align: 'center' });
        
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.text('OBJETO DEL FORMATO: Describir las características de las actividades de mantenimiento a realizar, el lugar preciso y los responsables de la ejecución.', 105, 28, { align: 'center' });
        
        // 1. PLANIFICACIÓN DEL EVENTO
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text('1. PLANIFICACIÓN DEL EVENTO', 20, 40);
        doc.setFont('helvetica', 'normal');
        doc.text('TIPO DE EVENTO: PROGRAMADO ☐ EVENTUAL EMERGENCIA ☒', 20, 48);
        doc.text(`ORDEN TRABAJO No. ${trabajo.orden || 'CEN55417CDN'}`, 20, 56);
        doc.text(`FECHA INICIO PROG.: ${trabajo.fechaInicio || '10/11/2025'}`, 20, 64);
        doc.text(`CIRCUITO: ${trabajo.circuito || '15CH02'}`, 20, 72);
        doc.text(`FECHA FINAL PROG.: ${trabajo.fechaFin || '10/11/2025'}`, 20, 80);
        doc.text(`HORA FINAL PROG.: ${trabajo.horaFin || '16:00:00'}`, 20, 88);
        doc.text(`ZONA: ${trabajo.zona || 'Centro'}`, 20, 96);
        doc.text(`MUNICIPIO: ${trabajo.municipio || 'CHACHAGUI'}`, 20, 104);
        doc.text(`COORDINADOR ASIGNADO: ${trabajo.coordinador || 'Hugo Jurado Grijalba'}`, 20, 112);
        
        // Tipo de trabajo y códigos seleccionados
        const codigoTrabajo = trabajo.codigoTrabajo || '';
        const descripcionCompleta = codigoTrabajo ? `${codigoTrabajo} - ${trabajo.descripcionTrabajo || ''}` : (trabajo.descripcionTrabajo || '');
        
        // Agregar códigos seleccionados al PDF
        let textoDescripcion = descripcionCompleta;
        if (trabajo.codigosSeleccionados && trabajo.codigosSeleccionados.length > 0) {
            const codigosTexto = trabajo.codigosSeleccionados.map(c => {
                const tipoTexto = c.tipo === 'trabajo' ? 'TRABAJO' : 'FALLA';
                return `${tipoTexto}: ${c.codigo} - ${c.descripcion}`;
            }).join(' | ');
            textoDescripcion += `\n\nCÓDIGOS SELECCIONADOS:\n${codigosTexto}`;
        }
        
        doc.text(`DESCRIPCIÓN DE TRABAJOS A REALIZAR: ${textoDescripcion}`, 20, 120, { maxWidth: 170 });
        doc.text(`OBSERVACIONES: ${trabajo.observaciones || ''}`, 20, 128, { maxWidth: 170 });
        
        // 2. EJECUCIÓN DEL EVENTO
        doc.setFont('helvetica', 'bold');
        doc.text('2. EJECUCIÓN DEL EVENTO', 20, 140);
        doc.setFont('helvetica', 'normal');
        doc.text('CARGA: NO SUSPENDIDA ☒ SUSPENDIDA ☐ LINEA VIVA ☐', 20, 148);
        doc.text(`CÓDIGO DE FALLA: ${trabajo.codigoFalla || 'P104'}`, 20, 156);
        doc.text(`SUBESTACIÓN: ${trabajo.subestacion || ''}`, 20, 164);
        doc.text(`CÓD. ESTRUCTURA/TRANSFORMADOR: ${trabajo.codigoEstructura || '15CH'}`, 20, 172);
        doc.text(`OBSERVACIONES: ${trabajo.obsEjecucion || ''}`, 20, 180);
        doc.text(`PENDIENTES: ${trabajo.pendientes || ''}`, 20, 188);
        
        // Nueva página para materiales
        doc.addPage();
        
        // 3. MATERIALES
        doc.setFont('helvetica', 'bold');
        doc.text('3. MATERIALES REQUISICIÓN', 20, 20);
        doc.setFont('helvetica', 'normal');
        doc.text('MATERIALES', 20, 28);
        
        if (trabajo.materiales && trabajo.materiales.length > 0) {
            let yPos = 36;
            trabajo.materiales.forEach(material => {
                doc.text(`${material.codigo || ''} | ${material.nombre || ''} | ${material.cantidad || 0} ${material.tipo || 'Unidades'}`, 20, yPos);
                yPos += 8;
            });
        } else {
            doc.text('No se han registrado materiales', 20, 36);
        }
        
        // Nueva página para permisos
        doc.addPage();
        
        // PERMISO DE TRABAJO SEGURO
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('PERMISO: TRABAJO SEGURO EN ALTURAS Y CONTROL DE RIESGO ELÉCTRICO', 105, 30, { align: 'center' });
        
        doc.setFontSize(8);
        doc.text('OBJETO DEL FORMATO: Prevenir la ocurrencia de accidentes durante la realización de trabajos en alturas y con exposición a riesgo eléctrico.', 105, 38, { align: 'center' });
        
        // 1. INFORMACIÓN PRELIMINAR
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text('1. INFORMACIÓN PRELIMINAR', 20, 50);
        doc.setFont('helvetica', 'normal');
        doc.text(`Orden de trabajo N°: ${trabajo.orden || 'CEN55417CDN'}`, 20, 58);
        doc.text(`Ubicación del sitio: ${trabajo.ubicacion || ''}`, 20, 66);
        doc.text(`Municipio: ${trabajo.municipio || 'CHACHAGUI'} ☒ Departamento: ${trabajo.departamento || 'Nariño'}`, 20, 74);
        doc.text(`Altura promedio para el trabajo: ${trabajo.alturaPromedio || '___'} metros`, 20, 82);
        
        // 2. DESCRIPCIÓN DE PROCEDIMIENTO
        doc.setFont('helvetica', 'bold');
        doc.text('2. DESCRIPCIÓN DE PROCEDIMIENTO', 20, 94);
        doc.setFont('helvetica', 'normal');
        doc.text('El Coordinador de Trabajo En Alturas con su grupo de trabajo deberá describir las actividades a realizar, identificar los peligros, valorar los riesgos y establecer los controles relacionados con caída de personas, caída de objetos, riesgos de origen eléctrico, la señalización y delimitación del área a intervenir.', 20, 102, { maxWidth: 170 });
        
        // Lista de verificación de EPP
        doc.setFont('helvetica', 'bold');
        doc.text('3. PERMISO CONCEDIDO A: (Verificación de EPP)', 20, 130);
        doc.setFont('helvetica', 'normal');
        
        const eppList = [
            '1. Casco Dieléctrico Con Barbuquejo Tipo II',
            '2. Gafas de Seguridad',
            '3. Protección Respiratoria',
            '4. Dotación (Ropa De Trabajo)',
            '5. Guantes De Seguridad',
            '6. Botas Dieléctricas',
            '7. Seguridad Balaclava o Monja',
            '8. Protección Solar',
            '9. Arnes Dieléctrico',
            '10. Eslinga de Posicionamiento',
            '11. Dispositivo De Anclaje Portátil',
            '12. Eslinga Con Absorbedor De Energía'
        ];
        
        let yEpp = 138;
        eppList.forEach(item => {
            doc.text(`☐ ${item}`, 20, yEpp);
            yEpp += 8;
        });
        
        // Nueva página para firmas
        doc.addPage();
        
        // 4. FIRMAS
        doc.setFont('helvetica', 'bold');
        doc.text('4. FIRMAS EN CONSTANCIA', 20, 30);
        doc.setFont('helvetica', 'normal');
        
        doc.text('Quien Autoriza:', 20, 45);
        doc.text('Coordinador de Grupo:', 20, 75);
        doc.text('Fdo. Hugo Jurado Grijalba', 20, 83);
        
        doc.text('Técnico Responsable:', 20, 105);
        doc.text(`Fdo. ${trabajo.tecnico || '________________'}`, 20, 113);
        doc.text(`C.C. ${trabajo.cedula || '_______________'}`, 20, 121);
        
        // Observaciones finales
        doc.setFont('helvetica', 'bold');
        doc.text('OBSERVACIONES:', 20, 140);
        doc.setFont('helvetica', 'normal');
        doc.text(`${trabajo.observacionesFinales || ''}`, 20, 148, { maxWidth: 170 });
        
        // Pie de página
        doc.setFontSize(8);
        doc.text('Centrales Eléctricas de Nariño S.A.E.S.P.', 105, 280, { align: 'center' });
        
        // Descargar el PDF
        const fileName = `Orden_Trabajo_${trabajo.circuito || 'Sin_Circuito'}_${new Date().toISOString().split('T')[0]}.pdf`;
        doc.save(fileName);
    }

    // Función para exportar todos los trabajos
    async exportarTodosPDF() {
        const trabajos = await this.getAllFromDB('trabajos');
        if (trabajos.length === 0) {
            alert('No hay trabajos para exportar');
            return;
        }

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF('p', 'mm', 'a4');
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(16);
        doc.text('REPORTE GENERAL DE TRABAJOS', 105, 20, { align: 'center' });
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Total de trabajos: ${trabajos.length}`, 105, 30, { align: 'center' });
        doc.text(`Fecha de generación: ${new Date().toLocaleDateString()}`, 105, 38, { align: 'center' });
        
        // Tabla resumen
        let yPos = 50;
        doc.setFont('helvetica', 'bold');
        doc.text('RESUMEN DE TRABAJOS:', 20, yPos);
        yPos += 10;
        
        doc.setFont('helvetica', 'normal');
        trabajos.forEach((trabajo, index) => {
            if (yPos > 270) {
                doc.addPage();
                yPos = 20;
            }
            doc.text(`${index + 1}. Orden: ${trabajo.orden || 'N/A'} | Circuito: ${trabajo.circuito || 'N/A'} | Fecha: ${trabajo.fechaCreacion || 'N/A'}`, 20, yPos);
            yPos += 8;
        });
        
        const fileName = `Reporte_Trabajos_${new Date().toISOString().split('T')[0]}.pdf`;
        doc.save(fileName);
    }

    // Obtener datos del trabajo actual desde los formularios
    getCurrentTrabajoData() {
        const ordenData = this.getFormData('ordenForm');
        const permisoData = this.getFormData('permisoForm');
        const profile = this.getUserProfile();
        
        return {
            tipoEvento: ordenData.tipoEvento || '',
            consignacion: `SGC-CDC-${ordenData.consignacion || ''}`,
            zona: ordenData.zona || '',
            circuito: ordenData.circuito || '',
            codigoTrabajo: ordenData.codigoTrabajo || '',
            fechaInicio: ordenData.fechaInicio || '',
            fechaFin: ordenData.fechaFin || '',
            horaFin: ordenData.horaFin || '',
            municipio: ordenData.municipio || '',
            coordinador: ordenData.coordinadorAsignado || '',
            descripcionTrabajo: ordenData.descripcionTrabajos || '',
            observaciones: ordenData.observaciones || '',
            codigoFalla: ordenData.codigoFalla || '',
            subestacion: ordenData.subestacion || '',
            codigoEstructura: ordenData.codigoEstructura || '',
            obsEjecucion: ordenData.observacionesEjecucion || '',
            alturaPromedio: permisoData.alturaPromedio || '',
            ubicacion: permisoData.ubicacion || '',
            tecnico: profile.nombre || '',
            cedula: profile.cedula || '',
            materiales: ordenData.materiales || [],
            observacionesFinales: ordenData.observaciones || '',
            // Agregar códigos seleccionados
            codigosSeleccionados: this.codigosSeleccionados || []
        };
    }

    // Funciones de base de datos
    async saveToDB(storeName, data) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.put(data);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async getAllFromDB(storeName) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.getAll();
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async deleteFromDB(storeName, id) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.delete(id);
            
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    async clearDB() {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['trabajos', 'fotos'], 'readwrite');
            const stores = ['trabajos', 'fotos'];
            
            let completed = 0;
            stores.forEach(storeName => {
                const store = transaction.objectStore(storeName);
                const request = store.clear();
                
                request.onsuccess = () => {
                    completed++;
                    if (completed === stores.length) {
                        resolve();
                    }
                };
                request.onerror = () => reject(request.error);
            });
        });
    }
}

// Inicializar aplicación
const app = new OrdenesTrabajoApp();