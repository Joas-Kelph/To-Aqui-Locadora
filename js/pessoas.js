function pessoas() {
    renderPessoas();

    document.getElementById('form-pessoa').addEventListener('submit', function (event) {
        event.preventDefault();
        salvarPessoa();
    });

    document.getElementById('btn-buscar-pessoa').addEventListener('click', function () {
        buscarPessoa();
    });

    document.getElementById('btn-consultar-cep').addEventListener('click', function () {
        consultarCep();
    });

    document.getElementById('btn-limpar-pessoa').addEventListener('click', function () {
        limparPessoaForm();
    });
}

function renderPessoas() {
    const pessoas = getStorageArray('pessoas');
    const tbody = document.getElementById('pessoas-info');
    tbody.innerHTML = '';

    pessoas.forEach(pessoa => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${formatarCPF(pessoa.CPF)}</td>
            <td>${pessoa.nome}</td>
            <td>${pessoa.ativo ? 'Sim' : 'Não'}</td>
            <td>
                <button type="button" class="btn btn-primary btn-sm me-1" onclick="editarPessoa(${pessoa.id})">Editar</button>
                <button type="button" class="btn btn-danger btn-sm" onclick="excluirPessoa(${pessoa.id})">Excluir</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function buscarPessoa() {
    const cpf = document.getElementById('buscar-pessoa-cpf').value.trim();
    if (!cpf) {
        alert('Digite o CPF para buscar.');
        return;
    }
    const pessoa = buscarPessoaPorCPF(cpf);
    if (!pessoa) {
        alert('Pessoa não encontrada.');
        return;
    }
    preencherFormPessoa(pessoa);
}

function preencherFormPessoa(pessoa) {
    document.getElementById('pessoa-id').value = pessoa.id;
    document.getElementById('cpf').value = formatarCPF(pessoa.CPF);
    document.getElementById('cpf').disabled = true;
    document.getElementById('nome').value = pessoa.nome;
    document.getElementById('email').value = pessoa.email;
    document.getElementById('data-nascimento').value = pessoa.dataNascimento;
    document.getElementById('ativo').checked = pessoa.ativo;
    document.getElementById('cep').value = pessoa.endereco.cep || '';
    document.getElementById('logradouro').value = pessoa.endereco.logradouro || '';
    document.getElementById('numero').value = pessoa.endereco.numero || '';
    document.getElementById('bairro').value = pessoa.endereco.bairro || '';
    document.getElementById('cidade').value = pessoa.endereco.cidade || '';
    document.getElementById('estado').value = pessoa.endereco.estado || '';
}

function limparPessoaForm() {
    document.getElementById('pessoa-id').value = '';
    document.getElementById('cpf').value = '';
    document.getElementById('cpf').disabled = false;
    document.getElementById('nome').value = '';
    document.getElementById('email').value = '';
    document.getElementById('data-nascimento').value = '';
    document.getElementById('ativo').checked = true;
    document.getElementById('cep').value = '';
    document.getElementById('logradouro').value = '';
    document.getElementById('numero').value = '';
    document.getElementById('bairro').value = '';
    document.getElementById('cidade').value = '';
    document.getElementById('estado').value = '';
}

function salvarPessoa() {
    const id = document.getElementById('pessoa-id').value;
    const cpf = formatarCPFNum(document.getElementById('cpf').value);
    const nome = document.getElementById('nome').value.trim();
    const email = document.getElementById('email').value.trim();
    const dataNascimento = document.getElementById('data-nascimento').value;
    const ativo = document.getElementById('ativo').checked;
    const cep = document.getElementById('cep').value.trim();
    const logradouro = document.getElementById('logradouro').value.trim();
    const numero = document.getElementById('numero').value.trim();
    const bairro = document.getElementById('bairro').value.trim();
    const cidade = document.getElementById('cidade').value.trim();
    const estado = document.getElementById('estado').value.trim().toUpperCase();

    if (!cpf || !nome || !email || !dataNascimento || !cep || !logradouro || !numero || !bairro || !cidade || !estado) {
        alert('Preencha todos os campos do formulário.');
        return;
    }

    const idade = calcularIdade(dataNascimento);
    if (idade < 18) {
        alert('A idade deve ser maior ou igual a 18 anos.');
        return;
    }

    const pessoas = getStorageArray('pessoas');
    if (!id) {
        if (buscarPessoaPorCPF(cpf)) {
            alert('Já existe uma pessoa cadastrada com este CPF.');
            return;
        }
        pessoas.push({
            id: nextId('pessoas'),
            nome: nome,
            CPF: cpf,
            email: email,
            ativo: ativo,
            dataNascimento: dataNascimento,
            endereco: {
                logradouro: logradouro,
                numero: numero,
                bairro: bairro,
                cidade: cidade,
                estado: estado,
                cep: cep
            }
        });
    } else {
        if (!podeEditarPessoa(id)) {
            alert('A pessoa não pode ser editada porque possui locação em aberto.');
            return;
        }
        const pessoa = pessoas.find(item => item.id === Number(id));
        if (!pessoa) return;
        pessoa.nome = nome;
        pessoa.email = email;
        pessoa.ativo = ativo;
        pessoa.dataNascimento = dataNascimento;
        pessoa.endereco = {
            logradouro: logradouro,
            numero: numero,
            bairro: bairro,
            cidade: cidade,
            estado: estado,
            cep: cep
        };
    }

    setStorageArray('pessoas', pessoas);
    renderPessoas();
    limparPessoaForm();
}

function calcularIdade(dataNascimento) {
    const hoje = new Date();
    const data = new Date(dataNascimento);
    let idade = hoje.getFullYear() - data.getFullYear();
    const mes = hoje.getMonth() - data.getMonth();
    if (mes < 0 || (mes === 0 && hoje.getDate() < data.getDate())) {
        idade -= 1;
    }
    return idade;
}

function consultarCep() {
    const cep = document.getElementById('cep').value.trim().replace(/\D/g, '');
    if (!cep || cep.length !== 8) {
        alert('Informe um CEP válido com 8 dígitos.');
        return;
    }

    fetch(`https://viacep.com.br/ws/${cep}/json/`)
        .then(response => response.json())
        .then(data => {
            if (data.erro) {
                alert('CEP não encontrado.');
                return;
            }
            document.getElementById('logradouro').value = data.logradouro || '';
            document.getElementById('bairro').value = data.bairro || '';
            document.getElementById('cidade').value = data.localidade || '';
            document.getElementById('estado').value = data.uf || '';
            document.getElementById('numero').focus();
        })
        .catch(() => {
            alert('Erro ao consultar o CEP. Tente novamente.');
        });
}

function editarPessoa(id) {
    const pessoa = obterPessoaPorId(id);
    if (!pessoa) return;
    if (!podeEditarPessoa(id)) {
        alert('A pessoa não pode ser editada porque possui locação em aberto.');
        return;
    }
    preencherFormPessoa(pessoa);
}

function excluirPessoa(id) {
    if (!podeEditarPessoa(id)) {
        alert('Não é possível excluir uma pessoa com locação em aberto.');
        return;
    }
    const pessoas = getStorageArray('pessoas').filter(item => item.id !== Number(id));
    setStorageArray('pessoas', pessoas);
    renderPessoas();
    limparPessoaForm();
}
