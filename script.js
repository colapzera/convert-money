const convertButton = document.querySelector('.converter-button');
const currencySelect = document.querySelector('.currency-select');
const currencyFromSelect = document.querySelector('.currency-from');
const currencies = {
    BRL: ['Real brasileiro', './img/bandeira do brasil.png'],
    USD: ['Dólar americano', './img/bandeira dos estados unidos.png'],
    EUR: ['Euro', './img/bandeira do euro.png'],
    GBP: ['Libra esterlina', './img/bandeira da libra.png'],
    BTC: ['Bitcoin', './img/bandeira do bitcoin.png']
};

function formatCurrency(value, currency) {
    if (currency === 'BTC') {
        return `₿ ${new Intl.NumberFormat('pt-BR', {
            minimumFractionDigits: 8,
            maximumFractionDigits: 8,
        }).format(value)}`;
    }

    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency,
    }).format(value);
}

async function getPairRate(pair) {
    const response = await fetch(
        `https://economia.awesomeapi.com.br/json/last/${pair}`,
        { cache: 'no-store' }
    );

    if (!response.ok) {
        return null;
    }

    const data = await response.json();
    const rate = Number(data[pair.replace('-', '')]?.bid);

    return Number.isFinite(rate) && rate > 0 ? rate : null;
}

async function convertValue() {
    const inputCurrencyValue = Number(document.querySelector('.input-currency').value);
    const currencyValueToConvert = document.querySelector('.currency-value-to-convert');
    const currencyValueConverted = document.querySelector('.currency-value');
    const from = currencyFromSelect.value;
    const to = currencySelect.value;

    currencyValueToConvert.textContent = formatCurrency(inputCurrencyValue, from);

    try {
        if (from === to) {
            currencyValueConverted.textContent = formatCurrency(inputCurrencyValue, to);
            return;
        }

        let rate = await getPairRate(`${to}-${from}`);
        let convertedValue;

        if (rate !== null) {
            convertedValue = inputCurrencyValue / rate;
        } else {
            rate = await getPairRate(`${from}-${to}`);

            if (rate === null) {
                throw new Error(`Cotação indisponível para ${from}/${to}`);
            }

            convertedValue = inputCurrencyValue * rate;
        }

        currencyValueConverted.textContent = formatCurrency(convertedValue, to);
    } catch (error) {
        currencyValueConverted.textContent = 'Erro ao obter cotação';
        console.error(error);
    }
}

function updateCurrencyDisplay() {
    const sourceCurrency = currencies[currencyFromSelect.value];
    const targetCurrency = currencies[currencySelect.value];
    const sourceFlag = document.querySelector('.bandeira-brasil');
    const targetFlag = document.querySelector('.bandeira-eua');

    document.querySelector('.currency-source').textContent = sourceCurrency[0];
    sourceFlag.src = sourceCurrency[1];
    sourceFlag.alt = `Bandeira: ${sourceCurrency[0]}`;

    document.querySelector('.currency-target').textContent = targetCurrency[0];
    targetFlag.src = targetCurrency[1];
    targetFlag.alt = `Bandeira: ${targetCurrency[0]}`;
}

function changeCurrency() {
    updateCurrencyDisplay();
    convertValue();
}

convertButton.addEventListener('click', convertValue);
currencyFromSelect.addEventListener('change', changeCurrency);
currencySelect.addEventListener('change', changeCurrency);
updateCurrencyDisplay();