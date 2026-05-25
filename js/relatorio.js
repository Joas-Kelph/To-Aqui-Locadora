function relatorio() {
    document.getElementById('btn-gerar-relatorio').addEventListener('click', function () {
        gerarRelatorio();
    });
}

function gerarRelatorio() {
    const inicio = document.getElementById('relatorio-data-inicio').value;
    const fim = document.getElementById('relatorio-data-fim').value;
    if (!inicio || !fim) {
        alert('Informe Data Início e Data Fim para gerar o relatório.');
        return;
    }

    const dataInicio = parseDate(inicio);
    const dataFim = parseDate(fim);
    if (!dataInicio || !dataFim || dataFim < dataInicio) {
        alert('As datas informadas são inválidas.');
        return;
    }

    const locacoes = getStorageArray('locacoes').filter(locacao => {
        const inicioLocacao = parseDate(locacao.dataInicio);
        const fimLocacao = parseDate(locacao.dataFim);
        return inicioLocacao <= dataFim && fimLocacao >= dataInicio;
    });

    const tbody = document.getElementById('relatorio-info');
    tbody.innerHTML = '';

    locacoes.forEach(locacao => {
        const pessoa = obterPessoaPorId(locacao.pessoaId) || { CPF: '---', nome: 'Pessoa não encontrada' };
        const carro = obterCarroPorId(locacao.carroId) || { placa: '---', modelo: null };
        const modelo = carro.modelo ? obterModeloPorId(carro.modelo) : null;
        const marca = modelo && modelo.marcaId ? obterMarcaPorId(modelo.marcaId) : null;
        const status = locacao.finalizado ? 'Finalizada' : 'Em aberto';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${formatarCPF(pessoa.CPF)}</td>
            <td>${pessoa.nome}</td>
            <td>${carro.placa} - ${marca ? marca.nome : '---'} ${modelo ? modelo.nome : '---'}</td>
            <td>${locacao.dataInicio}</td>
            <td>${locacao.dataFim}</td>
            <td>R$ ${locacao.valorTotal.toFixed(2)}</td>
            <td>${status}</td>
        `;
        tbody.appendChild(tr);
    });
}

