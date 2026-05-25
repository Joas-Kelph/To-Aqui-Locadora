function getStorageArray(key) {
  return JSON.parse(localStorage.getItem(key)) || [];
}

function setStorageArray(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function nextId(key) {
  const list = getStorageArray(key);
  if (!list.length) return 1;
  return Math.max(...list.map(item => Number(item.id))) + 1;
}

function formatarCPFNum(cpf) {
  return cpf.replace(/\D/g, '');
}

function validarCampos(obj, requiredFields) {
  for (const field of requiredFields) {
    const value = obj[field];
    if (value === undefined || value === null) return false;
    if (typeof value === 'string' && !value.trim()) return false;
  }
  return true;
}

function parseDate(value) {
  if (!value) return null;
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function diasInclusivos(dataInicio, dataFim) {
  const inicio = parseDate(dataInicio);
  const fim = parseDate(dataFim);
  if (!inicio || !fim || fim < inicio) return 0;
  const diff = Math.round((fim - inicio) / (1000 * 60 * 60 * 24));
  return diff + 1;
}

function isCarroEmLocacaoAtiva(carroId) {
  return getStorageArray('locacoes').some(locacao => locacao.carroId === Number(carroId) && !locacao.finalizado);
}

function temLocacaoAbertaPessoa(pessoaId) {
  return getStorageArray('locacoes').some(locacao => locacao.pessoaId === Number(pessoaId) && !locacao.finalizado);
}

function temLocacaoAtivaPorModelo(modeloId) {
  const carros = getStorageArray('carros');
  return getStorageArray('locacoes').some(locacao => {
    const carro = carros.find(c => c.id === locacao.carroId);
    return carro && carro.modelo === Number(modeloId);
  });
}

function temLocacaoAtivaPorMarca(marcaId) {
  const carros = getStorageArray('carros');
  const modelos = getStorageArray('modelos');
  return getStorageArray('locacoes').some(locacao => {
    const carro = carros.find(c => c.id === locacao.carroId);
    if (!carro) return false;
    const modelo = modelos.find(m => m.id === carro.modelo);
    return modelo && modelo.marcaId === Number(marcaId);
  });
}

function obterCarroPorId(id) {
  return getStorageArray('carros').find(carro => carro.id === Number(id));
}

function obterPessoaPorId(id) {
  return getStorageArray('pessoas').find(pessoa => pessoa.id === Number(id));
}

function obterModeloPorId(id) {
  return getStorageArray('modelos').find(modelo => modelo.id === Number(id));
}

function obterMarcaPorId(id) {
  return getStorageArray('marcas').find(marca => marca.id === Number(id));
}

function buscarPessoaPorCPF(cpf) {
  const cpfFormatado = formatarCPFNum(cpf);
  return getStorageArray('pessoas').find(pessoa => formatarCPFNum(pessoa.CPF) === cpfFormatado);
}

function buscarLocacoesAbertasPorCPF(cpf) {
  const pessoa = buscarPessoaPorCPF(cpf);
  if (!pessoa) return [];
  return getStorageArray('locacoes').filter(locacao => locacao.pessoaId === pessoa.id && !locacao.finalizado);
}

function buscarCarroPorPlaca(placa) {
  const placaLimpa = placa.trim().toUpperCase();
  return getStorageArray('carros').find(carro => carro.placa.toUpperCase() === placaLimpa);
}

function podeExcluirObjetoRelacionadoAoCarro(carroId) {
  return !isCarroEmLocacaoAtiva(carroId);
}

function podeEditarCarroEmLocacao(carroId) {
  return !isCarroEmLocacaoAtiva(carroId);
}

function podeEditarPessoa(pessoaId) {
  return !temLocacaoAbertaPessoa(pessoaId);
}

function podeEditarModelo(modeloId) {
  return !temLocacaoAtivaPorModelo(modeloId);
}

function podeEditarMarca(marcaId) {
  return !temLocacaoAtivaPorMarca(marcaId);
}

function podeExcluirMarca(marcaId) {
  const modelos = getStorageArray('modelos').filter(modelo => modelo.marcaId === Number(marcaId));
  const possuiLocacao = getStorageArray('locacoes').some(loc => {
    const carro = obterCarroPorId(loc.carroId);
    return carro && modelos.some(modelo => modelo.id === carro.modelo) && !loc.finalizado;
  });
  return !possuiLocacao && !modelos.length;
}

function podeExcluirModelo(modeloId) {
  const possuiLocacao = getStorageArray('locacoes').some(loc => {
    const carro = obterCarroPorId(loc.carroId);
    return carro && carro.modelo === Number(modeloId) && !loc.finalizado;
  });
  return !possuiLocacao;
}
