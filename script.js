const url = "https://api.open-meteo.com/v1/forecast?latitude=-30.0346&longitude=-51.2177&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,precipitation,weather_code&timezone=America%2FSao_Paulo";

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

function atualizarClimaNaTela(dados){

           
        //Seleciona o elemento no DOM
        const elementoTemperatura = document.querySelector("#temperatura-atual");
        const elementoDescricao = document.querySelector("#descricao-clima");
        const elementoSensacaoTermica = document.querySelector("#sensacao-termica");
        const elementoUmidade = document.querySelector("#umidade");
        const elementoVento = document.querySelector("#vento");
        const elementoPrecipitacao = document.querySelector("#precipitacao");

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
}



async function buscaClima() {
    try{
        
        const resposta = await fetch(url);

        if (!resposta.ok) {
            throw new Error("Erro ao consultar a API");
        }

        const dados = await resposta.json();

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



