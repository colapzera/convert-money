const convertButton = document.querySelector('.converter-button');
const currencySelect = document.querySelector('.currency-select');

async function convertValue() {
    const inputCurrencyValue = Number(document.querySelector('.input-currency').value);
    const currencyValueToConvert = document.querySelector('.currency-value-to-convert');
    const currencyValueConverted = document.querySelector('.currency-value');

    currencyValueToConvert.innerHTML = new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    }).format(inputCurrencyValue);

    const currencies = {
        dolar: ['USD-BRL', 'en-US', 'USD'],
        euro: ['EUR-BRL', 'de-DE', 'EUR'],
        libra: ['GBP-BRL', 'en-GB', 'GBP'],
        bitcoin: ['BTC-BRL', 'pt-BR', 'BTC']
    };

    const [currencyCode, locale, currency] = currencies[currencySelect.value];

    try {
        const response = await fetch(`https://economia.awesomeapi.com.br/json/last/${currencyCode}`);

        if (!response.ok) {
            throw new Error('Não foi possível consultar a cotação');
        }

        const data = await response.json();
        const currencyKey = currencyCode.replace('-', '');
        const rate = Number(data[currencyKey].bid);

        if (!rate) {
            throw new Error('Cotação indisponível');
        }

        if (currency === 'BTC') {
            currencyValueConverted.innerHTML = `₿ ${new Intl.NumberFormat(locale, {
                minimumFractionDigits: 8,
                maximumFractionDigits: 8,
            }).format(inputCurrencyValue / rate)}`;
            return;
        }

        currencyValueConverted.innerHTML = new Intl.NumberFormat(locale, {
            style: 'currency',
            currency,
        }).format(inputCurrencyValue / rate);
    } catch (error) {
        currencyValueConverted.innerHTML = 'Erro ao obter cotação';
        console.error(error);
    }
}

function changeCurrency() {
    const currencyName = document.querySelector('.currency-box:last-of-type .currency');
    const currencyFlag = document.querySelector('.bandeira-eua');
    const currencies = {
        dolar: ['Dólar americano', './img/bandeira dos estados unidos.png'],
        euro: ['Euro', './img/bandeira do euro.png'],
        libra: ['Libra Esterlina', './img/bandeira da libra.png'],
        bitcoin: ['Bitcoin', './img/bandeira do bitcoin.png']
    };
    const selectedCurrency = currencies[currencySelect.value];

    currencyName.innerHTML = selectedCurrency[0];
    currencyFlag.src = selectedCurrency[1];
    currencyFlag.alt = `Bandeira de ${selectedCurrency[0]}`;
    convertValue();
}

convertButton.addEventListener('click', convertValue);
currencySelect.addEventListener('change', changeCurrency);