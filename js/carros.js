let carroModal = null;
let marcaModal = null;
let modeloModal = null;

function carros() {
    renderCarros();
    renderMarcas();
    renderModelos();

    carroModal = new bootstrap.Modal(document.getElementById('modalCarro'));
    marcaModal = new bootstrap.Modal(document.getElementById('modalMarca'));
    modeloModal = new bootstrap.Modal(document.getElementById('modalModelo'));

    document.getElementById('btn-novo-carro').addEventListener('click', () => abrirCarroModal());
    document.getElementById('btn-nova-marca').addEventListener('click', () => abrirMarcaModal());
    document.getElementById('btn-novo-modelo').addEventListener('click', () => abrirModeloModal());
    document.getElementById('form-carro').addEventListener('submit', function (event) {
        event.preventDefault();
        salvarCarro();
    });
    document.getElementById('form-marca').addEventListener('submit', function (event) {
        event.preventDefault();
        salvarMarca();
    });
    document.getElementById('form-modelo').addEventListener('submit', function (event) {
        event.preventDefault();
        salvarModelo();
    });
    document.getElementById('carro-marca').addEventListener('change', atualizarOpcoesModelos);
}

function renderCarros() {
    const carros = getStorageArray('carros');
    const tbody = document.getElementById('carros-info');
    tbody.innerHTML = '';

    carros.forEach(carro => {
        const modelo = obterModeloPorId(carro.modelo) || { nome: 'Modelo não encontrado', marcaId: null };
        const marca = modelo.marcaId ? obterMarcaPorId(modelo.marcaId) : null;
        const status = carro.excluido ? 'Vendido' : isCarroEmLocacaoAtiva(carro.id) ? 'Alugado' : 'Disponível';
        const disabledEdit = !podeEditarCarro(carro.id) ? 'disabled' : '';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${carro.placa}</td>
            <td>${marca ? marca.nome : '---'}</td>
            <td>${modelo.nome}</td>
            <td>${carro.ano}</td>
            <td>R$ ${carro.diaria.toFixed(2)}</td>
            <td>${status}</td>
            <td>
                <button type="button" class="btn btn-primary btn-sm me-1" ${disabledEdit} onclick="abrirCarroModal(${carro.id})"><i class="fa-solid fa-square-pen"></i></button>
                <button type="button" class="btn btn-danger btn-sm" onclick="excluirCarro(${carro.id})"><i class="fa-solid fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function renderMarcas() {
    const marcas = getStorageArray('marcas');
    const tbody = document.getElementById('marcas-info');
    tbody.innerHTML = '';

    marcas.forEach(marca => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${marca.nome}</td>
            <td>
                <button type="button" class="btn btn-primary btn-sm me-1" onclick="abrirMarcaModal(${marca.id})"><i class="fa-solid fa-square-pen"></i></button>
                <button type="button" class="btn btn-danger btn-sm" onclick="excluirMarca(${marca.id})"><i class="fa-solid fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function renderModelos() {
    const modelos = getStorageArray('modelos');
    const tbody = document.getElementById('modelos-info');
    tbody.innerHTML = '';

    modelos.forEach(modelo => {
        const marca = obterMarcaPorId(modelo.marcaId) || { nome: 'Marca não encontrada' };
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${marca.nome}</td>
            <td>${modelo.nome}</td>
            <td>
                <button type="button" class="btn btn-primary btn-sm me-1" onclick="abrirModeloModal(${modelo.id})"><i class="fa-solid fa-square-pen"></i></button>
                <button type="button" class="btn btn-danger btn-sm" onclick="excluirModelo(${modelo.id})"><i class="fa-solid fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function abrirCarroModal(id = null) {
    preencherSelecaoMarcas('carro-marca');
    document.getElementById('carro-id').value = id || '';
    document.getElementById('placa').value = '';
    document.getElementById('carro-ano').value = '';
    document.getElementById('carro-diaria').value = '';
    document.getElementById('carro-marca').value = '';
    document.getElementById('carro-modelo').innerHTML = '<option value="">Selecione uma marca</option>';
    document.getElementById('placa').disabled = false;
    document.getElementById('modalCarroLabel').innerText = id ? 'Editar Carro' : 'Cadastro de Carro';

    if (id) {
        const carro = obterCarroPorId(id);
        if (!carro) return;
        document.getElementById('placa').value = carro.placa;
        document.getElementById('carro-ano').value = carro.ano;
        document.getElementById('carro-diaria').value = carro.diaria;
        const modelo = obterModeloPorId(carro.modelo);
        if (modelo) {
            document.getElementById('carro-marca').value = modelo.marcaId;
            atualizarOpcoesModelos();
            document.getElementById('carro-modelo').value = carro.modelo;
        }
        document.getElementById('placa').disabled = true;
    }
    carroModal.show();
}

function abrirMarcaModal(id = null) {
    document.getElementById('marca-id').value = id || '';
    document.getElementById('marca-nome').value = '';
    document.getElementById('modalMarcaLabel').innerText = id ? 'Editar Marca' : 'Cadastro de Marca';
    if (id) {
        const marca = obterMarcaPorId(id);
        if (!marca) return;
        document.getElementById('marca-nome').value = marca.nome;
    }
    marcaModal.show();
}

function abrirModeloModal(id = null) {
    preencherSelecaoMarcas('modelo-marca');
    document.getElementById('modelo-id').value = id || '';
    document.getElementById('modelo-nome').value = '';
    document.getElementById('modelo-marca').value = '';
    document.getElementById('modalModeloLabel').innerText = id ? 'Editar Modelo' : 'Cadastro de Modelo';
    if (id) {
        const modelo = obterModeloPorId(id);
        if (!modelo) return;
        document.getElementById('modelo-nome').value = modelo.nome;
        document.getElementById('modelo-marca').value = modelo.marcaId;
    }
    modeloModal.show();
}

function preencherSelecaoMarcas(selectId) {
    const marcas = getStorageArray('marcas');
    const select = document.getElementById(selectId);
    select.innerHTML = '<option value="">Selecione</option>';
    marcas.forEach(marca => {
        select.innerHTML += `<option value="${marca.id}">${marca.nome}</option>`;
    });
}

function atualizarOpcoesModelos() {
    const marcaId = Number(document.getElementById('carro-marca').value);
    const select = document.getElementById('carro-modelo');
    select.innerHTML = '<option value="">Selecione</option>';
    getStorageArray('modelos')
        .filter(modelo => modelo.marcaId === marcaId)
        .forEach(modelo => {
            select.innerHTML += `<option value="${modelo.id}">${modelo.nome}</option>`;
        });
}

function salvarCarro() {
    const id = document.getElementById('carro-id').value;
    const placa = document.getElementById('placa').value.trim().toUpperCase();
    const marcaId = Number(document.getElementById('carro-marca').value);
    const modeloId = Number(document.getElementById('carro-modelo').value);
    const ano = Number(document.getElementById('carro-ano').value);
    const diaria = parseFloat(document.getElementById('carro-diaria').value);

    if (!placa || !marcaId || !modeloId || !ano || !diaria) {
        alert('Preencha todos os campos do carro.');
        return;
    }

    if (!obterMarcaPorId(marcaId)) {
        alert('A marca selecionada não existe.');
        return;
    }
    if (!obterModeloPorId(modeloId)) {
        alert('O modelo selecionado não existe.');
        return;
    }

    const carros = getStorageArray('carros');
    if (!id) {
        if (buscarCarroPorPlaca(placa)) {
            alert('Uma placa não pode se repetir no cadastro de carros.');
            return;
        }
        carros.push({
            id: nextId('carros'),
            placa: placa,
            modelo: modeloId,
            ano: ano,
            diaria: diaria,
            excluido: false
        });
    } else {
        const carro = carros.find(item => item.id === Number(id));
        if (!carro) return;
        if (!podeEditarCarro(carro.id)) {
            alert('O carro não pode ser alterado porque possui locação não finalizada.');
            return;
        }
        carro.modelo = modeloId;
        carro.ano = ano;
        carro.diaria = diaria;
    }

    setStorageArray('carros', carros);
    renderCarros();
    renderModelos();
    carroModal.hide();
}

function salvarMarca() {
    const id = document.getElementById('marca-id').value;
    const nome = document.getElementById('marca-nome').value.trim();
    if (!nome) {
        alert('Informe o nome da marca.');
        return;
    }

    const marcas = getStorageArray('marcas');
    if (!id) {
        marcas.push({ id: nextId('marcas'), nome: nome });
    } else {
        if (!podeEditarMarca(id)) {
            alert('A marca não pode ser editada porque existe locação para ela.');
            return;
        }
        const marca = marcas.find(item => item.id === Number(id));
        if (!marca) return;
        marca.nome = nome;
    }

    setStorageArray('marcas', marcas);
    renderMarcas();
    preencherSelecaoMarcas('carro-marca');
    preencherSelecaoMarcas('modelo-marca');
    marcaModal.hide();
}

function salvarModelo() {
    const id = document.getElementById('modelo-id').value;
    const nome = document.getElementById('modelo-nome').value.trim();
    const marcaId = Number(document.getElementById('modelo-marca').value);

    if (!nome || !marcaId) {
        alert('Informe o modelo e a marca correspondente.');
        return;
    }

    if (!obterMarcaPorId(marcaId)) {
        alert('A marca selecionada não está cadastrada.');
        return;
    }

    const modelos = getStorageArray('modelos');
    if (!id) {
        modelos.push({ id: nextId('modelos'), nome: nome, marcaId: marcaId });
    } else {
        if (!podeEditarModelo(id)) {
            alert('O modelo não pode ser editado porque possui locações abertas.');
            return;
        }
        const modelo = modelos.find(item => item.id === Number(id));
        if (!modelo) return;
        modelo.nome = nome;
        modelo.marcaId = marcaId;
    }

    setStorageArray('modelos', modelos);
    renderModelos();
    atualizarOpcoesModelos();
    modeloModal.hide();
}

function excluirCarro(id) {
    if (!podeEditarCarro(id)) {
        alert('Não é possível excluir um carro que está em locação ativa.');
        return;
    }
    const carros = getStorageArray('carros');
    const carro = carros.find(item => item.id === Number(id));
    if (!carro) return;
    carro.excluido = true;
    setStorageArray('carros', carros);
    renderCarros();
}

function excluirMarca(id) {
    const modelos = getStorageArray('modelos').filter(modelo => modelo.marcaId === Number(id));
    if (modelos.length > 0) {
        alert('Não é possível excluir uma marca que possui modelos cadastrados.');
        return;
    }
    if (!podeExcluirMarca(id)) {
        alert('Não é possível excluir esta marca pois há locações ativas relacionadas.');
        return;
    }
    const marcas = getStorageArray('marcas').filter(item => item.id !== Number(id));
    setStorageArray('marcas', marcas);
    renderMarcas();
    preencherSelecaoMarcas('carro-marca');
    preencherSelecaoMarcas('modelo-marca');
}

function excluirModelo(id) {
    if (!podeExcluirModelo(id)) {
        alert('Não é possível excluir um modelo que possui locações ativas.');
        return;
    }
    const modelos = getStorageArray('modelos').filter(item => item.id !== Number(id));
    setStorageArray('modelos', modelos);
    renderModelos();
    atualizarOpcoesModelos();
}

function abrirCarroModalFromGlobal(id) {
    abrirCarroModal(id);
}

function abrirMarcaModalFromGlobal(id) {
    abrirMarcaModal(id);
}

function abrirModeloModalFromGlobal(id) {
    abrirModeloModal(id);
}

function podeEditarCarro(id) {
    return !isCarroEmLocacaoAtiva(Number(id));
}

