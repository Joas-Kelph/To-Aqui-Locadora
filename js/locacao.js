function locacao() {
    preencherCarrosDisponiveis();
    renderLocacoesAbertas();

    document.getElementById('btn-buscar-pessoa-locacao').addEventListener('click', buscarPessoaParaLocacao);
    document.getElementById('form-locacao').addEventListener('submit', function (event) {
        event.preventDefault();
        salvarLocacao();
    });
    document.getElementById('btn-buscar-locacao').addEventListener('click', function () {
        buscarLocacoesAbertas();
    });
    document.getElementById('locacao-carro').addEventListener('change', atualizarEstimativaLocacao);
    document.getElementById('locacao-inicio').addEventListener('change', atualizarEstimativaLocacao);
    document.getElementById('locacao-fim').addEventListener('change', atualizarEstimativaLocacao);
}

function preencherCarrosDisponiveis() {
    const carros = getStorageArray('carros');
    const select = document.getElementById('locacao-carro');
    select.innerHTML = '<option value="">Selecione</option>';
    carros.forEach(carro => {
        if (carro.excluido) return;
        if (isCarroEmLocacaoAtiva(carro.id)) return;
        const modelo = obterModeloPorId(carro.modelo) || { nome: 'Modelo não encontrado', marcaId: null };
        const marca = modelo.marcaId ? obterMarcaPorId(modelo.marcaId) : { nome: 'Marca não encontrada' };
        select.innerHTML += `<option value="${carro.id}">${carro.placa} - ${marca.nome} ${modelo.nome} - R$ ${carro.diaria.toFixed(2)}/dia</option>`;
    });
}

function buscarPessoaParaLocacao() {
    const cpf = document.getElementById('locacao-cpf').value.trim();
    if (!cpf) {
        alert('Digite o CPF da pessoa.');
        return;
    }
    const pessoa = buscarPessoaPorCPF(cpf);
    if (!pessoa) {
        alert('Pessoa não encontrada.');
        document.getElementById('locacao-nome').value = '';
        document.getElementById('locacao-status').value = '';
        document.getElementById('locacao-pessoa-id').value = '';
        return;
    }
    document.getElementById('locacao-nome').value = pessoa.nome;
    document.getElementById('locacao-status').value = pessoa.ativo ? 'Ativa' : 'Inativa';
    document.getElementById('locacao-pessoa-id').value = pessoa.id;
}

function atualizarEstimativaLocacao() {
    const carroId = document.getElementById('locacao-carro').value;
    const inicio = document.getElementById('locacao-inicio').value;
    const fim = document.getElementById('locacao-fim').value;
    const valorInput = document.getElementById('locacao-valor');

    if (!carroId || !inicio || !fim) {
        valorInput.value = '';
        return;
    }

    const dias = diasInclusivos(inicio, fim);
    if (dias <= 0) {
        valorInput.value = 'Datas inválidas';
        return;
    }
    const carro = obterCarroPorId(carroId);
    if (!carro) {
        valorInput.value = '';
        return;
    }
    valorInput.value = `R$ ${(carro.diaria * dias).toFixed(2)}`;
}

function salvarLocacao() {
    const pessoaId = Number(document.getElementById('locacao-pessoa-id').value);
    const carroId = Number(document.getElementById('locacao-carro').value);
    const inicio = document.getElementById('locacao-inicio').value;
    const fim = document.getElementById('locacao-fim').value;

    if (!pessoaId || !carroId || !inicio || !fim) {
        alert('Preencha todos os campos da locação.');
        return;
    }

    const pessoa = obterPessoaPorId(pessoaId);
    const carro = obterCarroPorId(carroId);
    if (!pessoa) {
        alert('Pessoa inválida.');
        return;
    }
    if (!pessoa.ativo) {
        alert('A pessoa selecionada não está ativa.');
        return;
    }
    if (!carro || carro.excluido) {
        alert('Carro inválido ou vendid o.');
        return;
    }
    if (isCarroEmLocacaoAtiva(carroId)) {
        alert('O carro selecionado já está em locação.');
        return;
    }

    const dias = diasInclusivos(inicio, fim);
    if (dias <= 0) {
        alert('As datas informadas devem ser válidas e o retorno deve ser no mesmo dia ou posterior.');
        return;
    }

    const locacoes = getStorageArray('locacoes');
    locacoes.push({
        id: nextId('locacoes'),
        pessoaId: pessoaId,
        carroId: carroId,
        dataInicio: inicio,
        dataFim: fim,
        valorTotal: Number((carro.diaria * dias).toFixed(2)),
        finalizado: false
    });

    setStorageArray('locacoes', locacoes);
    preencherCarrosDisponiveis();
    document.getElementById('form-locacao').reset();
    document.getElementById('locacao-valor').value = '';
    document.getElementById('locacao-nome').value = '';
    document.getElementById('locacao-status').value = '';
    document.getElementById('locacao-pessoa-id').value = '';
    renderLocacoesAbertas();
    alert('Locação registrada com sucesso.');
}

function renderLocacoesAbertas(cpf = '') {
    const cpfLimpo = formatarCPFNum(cpf || document.getElementById('buscar-locacao-cpf').value.trim());
    const locacoes = getStorageArray('locacoes').filter(locacao => !locacao.finalizado);
    const tbody = document.getElementById('locacoes-abertas');
    tbody.innerHTML = '';

    locacoes.forEach(locacao => {
        const pessoa = obterPessoaPorId(locacao.pessoaId);
        const carro = obterCarroPorId(locacao.carroId);
        if (!pessoa || !carro) return;
        if (cpfLimpo && formatarCPFNum(pessoa.CPF) !== cpfLimpo) return;
        const modelo = obterModeloPorId(carro.modelo) || { nome: 'Modelo não encontrado', marcaId: null };
        const marca = modelo.marcaId ? obterMarcaPorId(modelo.marcaId) : { nome: 'Marca não encontrada' };

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${formatarCPF(pessoa.CPF)}</td>
            <td>${pessoa.nome}</td>
            <td>${carro.placa} - ${marca.nome} ${modelo.nome}</td>
            <td>${locacao.dataInicio}</td>
            <td>${locacao.dataFim}</td>
            <td>R$ ${locacao.valorTotal.toFixed(2)}</td>
            <td><button type="button" class="btn btn-success btn-sm" onclick="finalizarLocacao(${locacao.id})">Finalizar</button></td>
        `;
        tbody.appendChild(tr);
    });
}

function buscarLocacoesAbertas() {
    renderLocacoesAbertas();
}

function finalizarLocacao(id) {
    const locacoes = getStorageArray('locacoes');
    const locacao = locacoes.find(item => item.id === Number(id));
    if (!locacao || locacao.finalizado) return;
    locacao.finalizado = true;
    setStorageArray('locacoes', locacoes);
    preencherCarrosDisponiveis();
    renderLocacoesAbertas();
    alert('Locação finalizada com sucesso.');
}
