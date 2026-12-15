//const url = "https://api.open-meteo.com/v1/forecast?latitude=-30.0346&longitude=-51.2177&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,precipitation,weather_code&timezone=America%2FSao_Paulo";
//const url = "https://api.open-meteo.com/v1/forecast?latitude=-30.0346&longitude=-51.2177&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,precipitation,weather_code&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,weather_code&timezone=America%2FSao_Paulo&forecast_days=7&daily=weather_code,temperature_2m_max,temperature_2m_min,relative_humidity_2m_mean,wind_speed_10m_max,precipitation_sum";
const url = "https://api.open-meteo.com/v1/forecast?latitude=-30.0346&longitude=-51.2177&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,precipitation,weather_code&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,weather_code&timezone=America%2FSao_Paulo&forecast_days=7&daily=weather_code,temperature_2m_max,temperature_2m_min,relative_humidity_2m_mean,wind_speed_10m_max,precipitation_sum,precipitation_probability_max";
function obterDescricaoClima(codigo) {

    const condicoes = {
        0: "Céu limpo",
        1: "Predominantemente limpo",
        2: "Parcialmente nublado",
        3: "Nublado",
        45: "Nevoeiro",
        48: "Nevoeiro",
        51: "Chuvisco leve",
        53: "Chuvisco moderado",
        55: "Chuvisco intenso",
        61: "Chuva fraca",
        63: "Chuva moderada",
        65: "Chuva forte",
        80: "Pancada de chuva leve",
        81: "Pancada de chuva moderadas",
        82: "Pancada de chuva violentas",
        85: "Pancada de neve",
        86: "Pancada de neve fortes",
        95: "Trovoada",
        96: "Trovoada com granizo leve",
        99: "Trovoada com granizo forte"
    };

    return condicoes[codigo] ?? "Condição desconhecida";
}


function obterIconeClima(codigo, hora) {

    const ehNoite = hora >= 18 || hora < 6;

    const icones = {
        // 0 - Céu limpo
        0: ehNoite
            ? "02-ceu-limpo-noite.svg"
            : "01-ceu-limpo-dia.svg",

        // 1 - Predominantemente limpo
        1: ehNoite
            ? "04-predominantemente-limpo-noite.svg"
            : "03-predominantemente-limpo-dia.svg",

        // 2 - Parcialmente nublado
        2: ehNoite
            ? "06-parcialmente-nublado-noite.svg"
            : "05-parcialmente-nublado-dia.svg",

        // 3 - Nublado
        3: "07-nublado.svg",

        // 45 e 48 - Nevoeiro
        45: "08-nevoeiro.svg",
        48: "08-nevoeiro.svg",

        // 51 e 53 - Chuvisco leve e moderado
        51: "09-chuvisco.svg",
        53: "09-chuvisco.svg",

        // 55 - Chuvisco intenso
        55: "10-chuvisco-intenso.svg",

        // 61 - Chuva fraca
        61: "11-chuva-fraca.svg",

        // 63 e 65 - Chuva moderada e forte
        63: "12-chuva-moderada-forte.svg",
        65: "12-chuva-moderada-forte.svg",

        // 80 - Pancada de chuva leve
        80: "11-chuva-fraca.svg",

        // 81 e 82 - Pancadas moderadas e violentas
        81: "12-chuva-moderada-forte.svg",
        82: "12-chuva-moderada-forte.svg",

        // 85 e 86 - Pancadas de neve
        // Ainda não temos ícones específicos de neve.

        // 95 - Trovoada
        95: "13-trovoada.svg",

        // 96 e 99 - Trovoada com granizo
        96: "14-trovoada-com-granizo.svg",
        99: "14-trovoada-com-granizo.svg"
    };

    return `assets/images/${icones[codigo] ?? "07-nublado.svg"}`;
}


async function buscarCoordenadas(cidade) {

    const urlGeocoding =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cidade)}&count=1&language=pt&format=json`;

    const resposta = await fetch(urlGeocoding);

    if (!resposta.ok) {
        throw new Error("Erro ao pesquisar a cidade.");
    }

    const dados = await resposta.json();

    if (!dados.results || dados.results.length === 0) {
        throw new Error("Cidade não encontrada.");
    }

    return dados.results[0];
}

async function selecionarCidade(cidade) {

    try {

        await buscarClimaPorCoordenadas(
            cidade.latitude,
            cidade.longitude
        );

        const elementoNomeCidade = document.querySelector("#nome-cidade");

        if (elementoNomeCidade) {
            elementoNomeCidade.textContent =
                `${cidade.name} - ${cidade.admin1 ?? cidade.country}`;
        }

    } catch (error) {

        console.error("Erro ao selecionar cidade:", error);
        alert(error.message);
    }
}

const elementoBusca = document.querySelector("#cidade");

let temporizadorBusca;

elementoBusca.addEventListener("input", () => {

    clearTimeout(temporizadorBusca);

    const nome = elementoBusca.value.trim();

    const elementoSugestoes =
        document.querySelector("#sugestoes-cidades");

    elementoSugestoes.innerHTML = "";

    if (nome.length < 2) {
        return;
    }

    temporizadorBusca = setTimeout(async () => {

        try {

            const cidades = await buscarSugestoesCidades(nome);

            exibirSugestoesCidades(cidades);

        } catch (error) {

            console.error("Erro no autocomplete:", error);
        }

    }, 400);
});

function atualizarDataTempoAtual(dados) {

    const dataHoje = dados.current.time.slice(0, 10);

    const dataFormatada = new Date(`${dataHoje}T12:00:00`);

    const elementoData = document.querySelector("#data-tempo-atual");

    if (elementoData) {
        elementoData.textContent = new Intl.DateTimeFormat("pt-BR", {
            weekday: "long",
            day: "2-digit",
            month: "long"
        }).format(dataFormatada);
    }
}

function exibirSugestoesCidades(cidades) {

    const elementoSugestoes = document.querySelector("#sugestoes-cidades");

    elementoSugestoes.innerHTML = "";

    cidades.forEach(cidade => {

        const sugestao = document.createElement("div");

        sugestao.classList.add("sugestao-cidade");

        const estado = cidade.admin1 ? ` - ${cidade.admin1}` : "";

        sugestao.textContent =
            `${cidade.name}${estado}, ${cidade.country}`;

        sugestao.addEventListener("click", async () => {

            document.querySelector("#cidade").value = cidade.name;

            elementoSugestoes.innerHTML = "";

            await selecionarCidade(cidade);
        });

        elementoSugestoes.appendChild(sugestao);
    });
}

async function buscarSugestoesCidades(nome) {

    const urlGeocoding =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(nome)}&count=8&language=pt&format=json`;

    const resposta = await fetch(urlGeocoding);

    if (!resposta.ok) {
        throw new Error("Erro ao buscar sugestões.");
    }

    const dados = await resposta.json();

    return dados.results ?? [];
}


async function buscarClimaPorCoordenadas(latitude, longitude) {

    const urlPrevisao = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,precipitation,weather_code&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,weather_code&timezone=America%2FSao_Paulo&forecast_days=7&daily=weather_code,temperature_2m_max,temperature_2m_min,relative_humidity_2m_mean,wind_speed_10m_max,precipitation_sum,precipitation_probability_max`;

    const resposta = await fetch(urlPrevisao);

    if (!resposta.ok) {
        throw new Error("Erro ao consultar a previsão do tempo.");
    }

    const dados = await resposta.json();

    atualizarClimaNaTela(dados);
}

async function testarBusca() {
    try {
        const cidade = await buscarCoordenadas("Curitiba");

        console.log(cidade);

    } catch (error) {
        console.error(error);
    }
}

//testarBusca();
async function pesquisarCidade() {

    try {
        const elementoCidade = document.querySelector("#cidade");
        const nomeCidade = elementoCidade.value.trim();

        if (!nomeCidade) {
            alert("Digite o nome de uma cidade.");
            return;
        }

        const cidade = await buscarCoordenadas(nomeCidade);

        await buscarClimaPorCoordenadas(
            cidade.latitude,
            cidade.longitude
        );

        // Atualiza o nome da cidade na tela
        const elementoNomeCidade = document.querySelector("#nome-cidade");

        if (elementoNomeCidade) {
            elementoNomeCidade.textContent =
                `${cidade.name} - ${cidade.admin1 ?? cidade.country}`;
        }

    } catch (error) {
        console.error("Erro na pesquisa:", error);
        alert(error.message);
    }
}

function atualizarClimaNaTela(dados){

           
        //Seleciona o elemento no DOM
        const elementoTemperatura = document.querySelector("#temperatura-atual");
        const elementoDescricao = document.querySelector("#descricao-clima");
        const elementoSensacaoTermica = document.querySelector("#sensacao-termica");
        const elementoUmidade = document.querySelector("#umidade");
        const elementoVento = document.querySelector("#vento");
        const elementoPrecipitacao = document.querySelector("#precipitacao");

        //Elementos da previsão por Hora
        const elementoContainerHora = document.querySelector(".container-hora-previsao");
        
       
        const elementosObrigatorios = {
            temperatura: elementoTemperatura,
            sensacaoTermica: elementoSensacaoTermica,
            umidade: elementoUmidade,
            vento: elementoVento,
            precipitacao: elementoPrecipitacao,
            descricao: elementoDescricao
        };

        const elementosAusentes = Object.entries(elementosObrigatorios)
        .filter(([, elemento]) => !elemento)
        .map(([nome]) => nome);

        if (elementosAusentes.length > 0) {
            throw new Error(
                `Elementos não encontrados no HTML: ${elementosAusentes.join(", ")}`
            );
        }
        
        //Exibe a temperatura Atual, alterando o elemento HTML
        elementoTemperatura.textContent= `${Math.round(dados.current.temperature_2m)}°C`
        elementoDescricao.textContent = obterDescricaoClima(dados.current.weather_code);
        elementoSensacaoTermica.textContent= `Sensação térmica: ${dados.current.apparent_temperature}°C`
        elementoUmidade.textContent= `Umidade: ${dados.current.relative_humidity_2m}%`
        elementoVento.textContent= `Vento: ${dados.current.wind_speed_10m} km/h`
        elementoPrecipitacao.textContent= `Precipitação: ${dados.current.precipitation} mm`

        // Seleciona o modelo uma única vez, antes do for
        const elementoModeloCard = document.querySelector(".modelo-card");

        if (!elementoContainerHora || !elementoModeloCard) {
            throw new Error("Container ou card modelo não encontrado.");
        }

        // Remove os cards gerados anteriormente
        elementoContainerHora
            .querySelectorAll(".hora-previsao:not(.modelo-card)")
            .forEach(card => card.remove());
        
        const dataHoje = dados.current.time.slice(0, 10);
        atualizarPrevisaoHoraria(dados, dataHoje);
        atualizarPrevisaoSemanal(dados);    

        //Exibe a previsão de Hora em Hora via Array, alterando o elemento HTML
         for (let i = 0; i < dados.hourly.time.length; i++) {
            
            const dataHora = dados.hourly.time[i];

            const dataPrevisao = dataHora.slice(0, 10);

            // Ignora os horários de outros dias
            if (dataPrevisao !== dataHoje) {
                continue;
            }

            const horaAtual = dados.current.time.slice(0, 13);
            const horaPrevisao = dataHora.slice(0, 13);

            // Ignora os horários que já passaram
            if (horaPrevisao < horaAtual) {
                continue;
            }

            const hora = dataHora.split("T")[1];
            const temperatura = Math.round(dados.current.temperature_2m);
            const probabilidadeChuva = dados.hourly.precipitation_probability[i];
            const horaNumerica = Number(hora.split(":")[0]);

            // Cria o clone
            const novoCard = elementoModeloCard.cloneNode(true);

            // Remove a classe do modelo
            novoCard.classList.remove("modelo-card", "hora-atual");
 
            const elementoHora = novoCard.querySelector(".hora");
            const elementoTemperatura = novoCard.querySelector(".temperatura-hora");
            const elementoProbabilidade = novoCard.querySelector(".probabilidade-chuva");
            const elementoStatus = novoCard.querySelector(".status-atual");
            const elementoIcone = novoCard.querySelector(".icone-hora-clima img");

            // Preenche os dados
            elementoHora.textContent = hora;
            elementoTemperatura.textContent = `${temperatura}°C`;
            elementoProbabilidade.textContent = `💧 ${probabilidadeChuva}%`;
            const codigoClima = dados.hourly.weather_code[i];

            console.log({
                hora: horaNumerica,
                codigoClima: codigoClima,
                icone: obterIconeClima(codigoClima, horaNumerica)
            });

            elementoIcone.src = obterIconeClima(codigoClima, horaNumerica);
            elementoIcone.alt = obterDescricaoClima(codigoClima);

            // Identifica o horário atual
            if (horaPrevisao === horaAtual) {
                novoCard.classList.add("hora-atual");
                elementoStatus.textContent = "Atual";
            } else {
                elementoStatus.remove();
            }

            elementoContainerHora.appendChild(novoCard);
        }

        atualizarPrevisaoSemanal(dados);
        atualizarDataTempoAtual(dados);
}

function atualizarTempoAtualPorDia(dados, dataSelecionada) {

    const indice = dados.daily.time.indexOf(dataSelecionada);

    if (indice === -1) {
        return;
    }

    const temperaturaMaxima = Math.round(dados.daily.temperature_2m_max[indice]);
    const temperaturaMinima = Math.round(dados.daily.temperature_2m_min[indice]);
    const umidade = dados.daily.relative_humidity_2m_mean[indice];
    const vento = dados.daily.wind_speed_10m_max[indice];
    const codigoClima = dados.daily.weather_code[indice];
    const precipitacao = dados.daily.precipitation_sum[indice];

    const dataFormatada = new Date(`${dataSelecionada}T12:00:00`);

    // Atualiza a data
    document.querySelector("#data-tempo-atual").textContent =
        new Intl.DateTimeFormat("pt-BR", {
            weekday: "long",
            day: "2-digit",
            month: "long"
        }).format(dataFormatada);

    // Atualiza a temperatura
    document.querySelector("#temperatura-atual").innerHTML =
    `<span class="temp-max">${temperaturaMaxima}°</span>
     <span class="temp-separador"> / </span>
     <span class="temp-min">${temperaturaMinima}°</span>`;

    // Atualiza a descrição
    document.querySelector("#descricao-clima").textContent =
        obterDescricaoClima(codigoClima);

    // Atualiza umidade e vento
    document.querySelector("#umidade").textContent =
        `Umidade média: ${umidade}%`;

    document.querySelector("#vento").textContent =
        `Vento máximo: ${vento} km/h`;

    document.querySelector("#precipitacao").textContent =
    `Precipitação: ${precipitacao} mm |`;    

    // Atualiza o ícone
    const elementoIcone = document.querySelector(".icone-tempo-atual img");

    elementoIcone.src = obterIconeClima(codigoClima, 12);
    elementoIcone.alt = obterDescricaoClima(codigoClima);
}



function atualizarPrevisaoHoraria(dados, dataSelecionada) {

    const elementoContainer = document.querySelector(".container-hora-previsao");
    const elementoModelo = document.querySelector(".modelo-card");

    if (!elementoContainer || !elementoModelo) {
        throw new Error("Container ou card modelo da previsão horária não encontrado.");
    }

    // Remove os cards anteriores
    elementoContainer
        .querySelectorAll(".hora-previsao:not(.modelo-card)")
        .forEach(card => card.remove());

    const dataHoje = dados.current.time.slice(0, 10);
    const horaAtual = dados.current.time.slice(0, 13);

    // Formata a data selecionada
    const dataFormatada = new Date(`${dataSelecionada}T12:00:00`);

    const elementoData = document.querySelector("#data-previsao-horaria");

    if (elementoData) {
        elementoData.textContent = new Intl.DateTimeFormat("pt-BR", {
            weekday: "long",
            day: "2-digit",
            month: "long"
        }).format(dataFormatada);
    }

    // Percorre os horários disponíveis
    for (let i = 0; i < dados.hourly.time.length; i++) {

        const dataHora = dados.hourly.time[i];
        const dataPrevisao = dataHora.slice(0, 10);

        // Mostra somente o dia selecionado
        if (dataPrevisao !== dataSelecionada) {
            continue;
        }

        const horaPrevisao = dataHora.slice(0, 13);

        // Se for hoje, ignora os horários que já passaram
        if (dataSelecionada === dataHoje && horaPrevisao < horaAtual) {
            continue;
        }

        const hora = dataHora.split("T")[1];
        const temperatura = dados.hourly.temperature_2m[i];
        const probabilidadeChuva = dados.hourly.precipitation_probability[i];
        const precipitacao = dados.hourly.precipitation[i];
        const codigoClima = dados.hourly.weather_code[i];
        const horaNumerica = Number(hora.split(":")[0]);

        // Clona o card modelo
        const novoCard = elementoModelo.cloneNode(true);

        novoCard.classList.remove("modelo-card", "hora-atual");

        const elementoHora = novoCard.querySelector(".hora");
        const elementoTemperatura = novoCard.querySelector(".temperatura-hora");
        const elementoProbabilidade = novoCard.querySelector(".probabilidade-chuva");
        const elementoStatus = novoCard.querySelector(".status-atual");
        const elementoIcone = novoCard.querySelector(".icone-hora-clima img");

        // Preenche os dados
        elementoHora.textContent = hora;
        elementoTemperatura.textContent = `${temperatura}°C`;
        elementoProbabilidade.textContent =
            `💧 ${probabilidadeChuva}% | 🌧️ ${Number(precipitacao ?? 0).toFixed(1)} mm`;

        elementoIcone.src = obterIconeClima(codigoClima, horaNumerica);
        elementoIcone.alt = obterDescricaoClima(codigoClima);

        // Identifica o horário atual
        if (dataSelecionada === dataHoje && horaPrevisao === horaAtual) {
            novoCard.classList.add("hora-atual");
            elementoStatus.textContent = "Atual";
        } else {
            elementoStatus.remove();
        }

        elementoContainer.appendChild(novoCard);
    }
}



function atualizarPrevisaoSemanal(dados) {

    // Seleciona o container e o card modelo
    const elementoContainer = document.querySelector(".previsao-semanal");
    const elementoModelo = document.querySelector(".modelo-dia");

    if (!elementoContainer || !elementoModelo) {
        throw new Error("Container ou card modelo da previsão semanal não encontrado.");
    }

    // Remove os cards gerados anteriormente
    elementoContainer
        .querySelectorAll(".dia-previsao:not(.modelo-dia)")
        .forEach(card => card.remove());

    // Data atual
    const dataHoje = dados.current.time.slice(0, 10);

    // Percorre os sete dias da previsão
    for (let i = 0; i < dados.daily.time.length; i++) {

        // Obtém os dados do dia
        const data = dados.daily.time[i];
        const codigoClima = dados.daily.weather_code[i];
        const temperaturaMaxima = dados.daily.temperature_2m_max[i];
        const temperaturaMinima = dados.daily.temperature_2m_min[i];
        const umidade = dados.daily.relative_humidity_2m_mean[i];
        const vento = dados.daily.wind_speed_10m_max[i];
        const probabilidadeChuva = dados.daily.precipitation_probability_max[i];
        const precipitacao = dados.daily.precipitation_sum[i];

        // Formata o nome do dia da semana
        const dataFormatada = new Date(`${data}T12:00:00`);

        const diaSemana = new Intl.DateTimeFormat("pt-BR", {
            weekday: "long"
        }).format(dataFormatada);

        // Clona o card modelo
        const novoCard = elementoModelo.cloneNode(true);

        novoCard.classList.remove("modelo-dia");

        // Guarda a data no card
        novoCard.dataset.data = data;

        // Seleciona os elementos internos do card
        const elementoDia = novoCard.querySelector(".dia-semana");
        const elementoIcone = novoCard.querySelector(".icone-clima img");
        const elementosInfo = novoCard.querySelectorAll(".item-clima span");
        const elementoMaxima = novoCard.querySelector(".temp-max");
        const elementoMinima = novoCard.querySelector(".temp-min");
        const elementoProbabilidade = novoCard.querySelector(".probabilidade-chuva");
        const elementoPrecipitacao = novoCard.querySelector(".precipitacao-dia");

        // Preenche as informações
        elementoDia.textContent =
            diaSemana.charAt(0).toUpperCase() + diaSemana.slice(1);

        elementoIcone.src = obterIconeClima(codigoClima, 12);
        elementoIcone.alt = obterDescricaoClima(codigoClima);

        elementosInfo[0].textContent = `${umidade}%`;
        elementosInfo[1].textContent = `${vento} km/h`;

        elementoMaxima.textContent = `Máx. ${temperaturaMaxima}°C`;
        elementoMinima.textContent = `Mín. ${temperaturaMinima}°C`;

        // Preenche probabilidade e quantidade de chuva
        elementoProbabilidade.textContent = `🌧️ ${probabilidadeChuva ?? 0}%  |`;
        elementoPrecipitacao.textContent =
            `${Number(precipitacao ?? 0).toFixed(1)} mm`;

        // Destaca o dia atual inicialmente
        if (data === dataHoje) {
            novoCard.classList.add("dia-selecionado");
        }

        // Permite selecionar o dia com clique
        novoCard.addEventListener("click", () => {

            // Atualiza a previsão por hora
            atualizarPrevisaoHoraria(dados, data);

            // Remove o destaque dos outros dias
            elementoContainer
                .querySelectorAll(".dia-previsao")
                .forEach(card => card.classList.remove("dia-selecionado"));

            // Destaca o dia selecionado
            novoCard.classList.add("dia-selecionado");

            // Atualiza o tempo atual para o dia selecionado
            atualizarTempoAtualPorDia(dados, data);
        });

        // Adiciona o card ao container
        elementoContainer.appendChild(novoCard);
    }
}


async function buscaClima() {
    try {

        const resposta = await fetch(url);

        if (!resposta.ok) {
            throw new Error("Erro ao consultar a API");
        }

        const dados = await resposta.json();

        document.querySelector("#precipitacao").textContent =
        `Precipitação: ${dados.current.precipitation} mm`;

        console.log("Dados horários:", dados.hourly);
console.log("Precipitação por hora:", dados.hourly.precipitation);

        atualizarClimaNaTela(dados);

    } catch (error) {

         console.error("Erro ao buscar clima:", error);
    console.error("Local do erro:", error.stack);

    const elementoDescricao = document.querySelector("#descricao-clima");

    if (elementoDescricao) {
        elementoDescricao.textContent = "Erro: " + error.message;
    }
}
}

buscaClima();

// Evento do botão Buscar
document.querySelector("#btn-buscar")
    .addEventListener("click", pesquisarCidade);

// Evento da tecla Enter
document.querySelector("#cidade")
    .addEventListener("keydown", (evento) => {

        if (evento.key === "Enter") {
            pesquisarCidade();
        }

    });    



