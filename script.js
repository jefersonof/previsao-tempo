//const url = "https://api.open-meteo.com/v1/forecast?latitude=-30.0346&longitude=-51.2177&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,precipitation,weather_code&timezone=America%2FSao_Paulo";
const url = "https://api.open-meteo.com/v1/forecast?latitude=-30.0346&longitude=-51.2177&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,precipitation,weather_code&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,weather_code&timezone=America%2FSao_Paulo&forecast_days=7&daily=weather_code,temperature_2m_max,temperature_2m_min,relative_humidity_2m_mean,wind_speed_10m_max";
function obterDescricaoClima(codigo) {

    const condicoes = {
        0: "Céu limpo",
        1: "Predominantemente limpo",
        2: "Parcialmente nublado",
        3: "Nublado",
        45: "Nevoeiro",
        48: "Nevoeiro",
        51: "Chuvisco",
        53: "Chuvisco",
        55: "Chuvisco intenso",
        61: "Chuva fraca",
        63: "Chuva moderada",
        65: "Chuva forte",
        95: "Trovoada",
        96: "Trovoada com granizo",
        99: "Trovoada com granizo"
    };

    return condicoes[codigo] ?? "Condição desconhecida";
}

function obterIconeClima(codigo, hora) {

    const ehNoite = hora >= 18 || hora < 6;

    const icones = {
        0: ehNoite ? "icon-moon.svg" : "icon-sunny.webp",
        1: ehNoite ? "icon-moon.svg" : "icon-sunny.webp",
        2: ehNoite ? "icon-night-cloudy.svg" : "icon-partly-cloudy.webp",
        3: "icon-partly-cloudy.webp",
        45: "icon-partly-cloudy.webp",
        48: "icon-partly-cloudy.webp",
        51: "icon-drizzle.webp",
        53: "icon-drizzle.webp",
        55: "icon-drizzle.webp",
        61: "icon-drizzle.webp",
        63: "icon-drizzle.webp",
        65: "icon-drizzle.webp",
        80: "icon-drizzle.webp",
        81: "icon-drizzle.webp",
        82: "icon-drizzle.webp",
        95: "icon-drizzle.webp",
        96: "icon-drizzle.webp",
        99: "icon-drizzle.webp"
    };

    return `assets/images/${icones[codigo] ?? "icon-partly-cloudy.webp"}`;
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

async function buscarClimaPorCoordenadas(latitude, longitude) {

    const urlPrevisao = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,precipitation,weather_code&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,weather_code&timezone=America%2FSao_Paulo&forecast_days=7&daily=weather_code,temperature_2m_max,temperature_2m_min,relative_humidity_2m_mean,wind_speed_10m_max`;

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
        elementoTemperatura.textContent= `${dados.current.temperature_2m}°C`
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
            const temperatura = dados.hourly.temperature_2m[i];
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

    // Percorre os sete dias da previsão
    for (let i = 0; i < dados.daily.time.length; i++) {

        // Obtém os dados do dia
        const data = dados.daily.time[i];
        const codigoClima = dados.daily.weather_code[i];
        const temperaturaMaxima = dados.daily.temperature_2m_max[i];
        const temperaturaMinima = dados.daily.temperature_2m_min[i];
        const umidade = dados.daily.relative_humidity_2m_mean[i];
        const vento = dados.daily.wind_speed_10m_max[i];

        // Formata o nome do dia da semana
        const dataFormatada = new Date(`${data}T12:00:00`);

        const diaSemana = new Intl.DateTimeFormat("pt-BR", {
            weekday: "long"
        }).format(dataFormatada);

        // Clona o card modelo
        const novoCard = elementoModelo.cloneNode(true);

        novoCard.classList.remove("modelo-dia");

        // Seleciona os elementos internos do card
        const elementoDia = novoCard.querySelector(".dia-semana");
        const elementoIcone = novoCard.querySelector(".icone-clima img");
        const elementosInfo = novoCard.querySelectorAll(".item-clima span");
        const elementoMaxima = novoCard.querySelector(".temp-max");
        const elementoMinima = novoCard.querySelector(".temp-min");

        // Preenche as informações
        elementoDia.textContent =
            diaSemana.charAt(0).toUpperCase() + diaSemana.slice(1);

        elementoIcone.src = obterIconeClima(codigoClima, 12);
        elementoIcone.alt = obterDescricaoClima(codigoClima);

        elementosInfo[0].textContent = `${umidade}%`;
        elementosInfo[1].textContent = `${vento} km/h`;

        elementoMaxima.textContent = `Máx. ${temperaturaMaxima}°C`;
        elementoMinima.textContent = `Mín. ${temperaturaMinima}°C`;

        // Adiciona o card ao container
        elementoContainer.appendChild(novoCard);
    }
}



async function buscaClima() {
    try{
        
        const resposta = await fetch(url);

        if (!resposta.ok) {
            throw new Error("Erro ao consultar a API");
        }

        const dados = await resposta.json();

       // console.log(dados.daily);

        atualizarClimaNaTela(dados);
   
    } catch(error){
        console.error("Erro ao buscar clima:", error);

        const elementoDescricao = document.querySelector("#descricao-clima");

        if (elementoDescricao) {
            elementoDescricao.textContent =
                "Não foi possível carregar o clima.";
        }
        
    }    

}
buscaClima()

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



