//Лабораторна робота №4, варіант 18
//П'ять простих алгоритмів сортування для чисел і записів BOLN

const dataTypeSelect = document.getElementById("dataType");
const amountSelect = document.getElementById("amount");
const algorithmSelect = document.getElementById("algorithm");
const fileInput = document.getElementById("fileInput");
const resultBlock = document.getElementById("result");
const sourceStatus = document.getElementById("sourceStatus");
const statisticsBody = document.getElementById("statisticsBody");
const downloadButton = document.getElementById("downloadButton");

let records = [...window.defaultRecords];
let numbers = [...window.defaultNumbers];
let reportText = "";

const algorithmNames = {
    insertion: "Вставками",
    bubble: "Обміном",
    selection: "Вибором",
    shell: "Методом Шелла",
    quick: "Швидке сортування"
};

//показуємо окреме вікно з темою та виконавцем
window.addEventListener("load", function(){
    alert("Лабораторна робота №4\nАлгоритми внутрішнього сортування\nВаріант 18\nВиконавець: Никорак Назарій");
});

function updateAmountOptions(){
    const amounts = dataTypeSelect.value === "records" ? [5, 10, 25] : [10, 100, 1000, 10000];
    amountSelect.innerHTML = "";

    for(const amount of amounts){
        const option = document.createElement("option");
        option.value = amount;
        option.textContent = amount;
        amountSelect.appendChild(option);
    }

    updateSourceStatus();
}

function updateSourceStatus(){
    const currentData = dataTypeSelect.value === "records" ? records : numbers;
    sourceStatus.textContent = `Завантажено з файлу: ${currentData.length} елементів.`;
}

function createStatistics(){
    return {
        comparisons: 0,
        moves: 0
    };
}

//кожне порівняння рахуємо в одному місці
function compare(a, b, comparator, statistics){
    statistics.comparisons++;
    return comparator(a, b);
}

function insertionSort(items, comparator, statistics){
    for(let i = 1; i < items.length; i++){
        const current = items[i];
        let j = i - 1;

        while(j >= 0 && compare(items[j], current, comparator, statistics) > 0){
            items[j + 1] = items[j];
            statistics.moves++;
            j--;
        }

        items[j + 1] = current;
        statistics.moves++;
    }
}

function bubbleSort(items, comparator, statistics){
    for(let end = items.length - 1; end > 0; end--){
        let changed = false;

        for(let i = 0; i < end; i++){
            if(compare(items[i], items[i + 1], comparator, statistics) > 0){
                const temporary = items[i];
                items[i] = items[i + 1];
                items[i + 1] = temporary;
                statistics.moves++;
                changed = true;
            }
        }

        if(!changed) return;
    }
}

function selectionSort(items, comparator, statistics){
    for(let i = 0; i < items.length - 1; i++){
        let minIndex = i;

        for(let j = i + 1; j < items.length; j++){
            if(compare(items[j], items[minIndex], comparator, statistics) < 0){
                minIndex = j;
            }
        }

        if(minIndex !== i){
            const temporary = items[i];
            items[i] = items[minIndex];
            items[minIndex] = temporary;
            statistics.moves++;
        }
    }
}

function shellSort(items, comparator, statistics){
    let gap = Math.floor(items.length / 2);

    while(gap > 0){
        for(let i = gap; i < items.length; i++){
            const current = items[i];
            let j = i;

            while(j >= gap && compare(items[j - gap], current, comparator, statistics) > 0){
                items[j] = items[j - gap];
                statistics.moves++;
                j -= gap;
            }

            items[j] = current;
            statistics.moves++;
        }

        gap = Math.floor(gap / 2);
    }
}

function quickSort(items, comparator, statistics){
    function sort(left, right){
        let i = left;
        let j = right;
        const pivot = items[Math.floor((left + right) / 2)];

        //розділяємо масив відносно опорного елемента
        while(i <= j){
            while(compare(items[i], pivot, comparator, statistics) < 0) i++;
            while(compare(items[j], pivot, comparator, statistics) > 0) j--;

            if(i <= j){
                if(i !== j){
                    const temporary = items[i];
                    items[i] = items[j];
                    items[j] = temporary;
                    statistics.moves++;
                }
                i++;
                j--;
            }
        }

        if(left < j) sort(left, j);
        if(i < right) sort(i, right);
    }

    if(items.length > 1) sort(0, items.length - 1);
}

function getComparator(){
    if(dataTypeSelect.value === "numbers"){
        return function(a, b){
            return a - b;
        };
    }

    //рядок YYYY-MM-DD можна безпечно порівнювати як звичайний текст
    return function(a, b){
        return a.admissionDate.localeCompare(b.admissionDate);
    };
}

function runSort(algorithm, source){
    const items = [...source];       //кожен алгоритм отримує однакові вихідні дані
    const statistics = createStatistics();
    const comparator = getComparator();
    const startTime = performance.now();

    if(algorithm === "insertion") insertionSort(items, comparator, statistics);
    if(algorithm === "bubble") bubbleSort(items, comparator, statistics);
    if(algorithm === "selection") selectionSort(items, comparator, statistics);
    if(algorithm === "shell") shellSort(items, comparator, statistics);
    if(algorithm === "quick") quickSort(items, comparator, statistics);

    return {
        items: items,
        comparisons: statistics.comparisons,
        moves: statistics.moves,
        time: performance.now() - startTime
    };
}

function getSelectedData(){
    const amount = Number(amountSelect.value);
    const source = dataTypeSelect.value === "records" ? records : numbers;
    return source.slice(0, amount);
}

function formatItems(items){
    if(dataTypeSelect.value === "numbers"){
        return items.join(", ");
    }

    return items.map(function(item){
        return `${item.admissionDate} — ${item.fullName}, ${item.diagnosis}`;
    }).join("\n");
}

function showOneSort(){
    const source = getSelectedData();
    const algorithm = algorithmSelect.value;
    const result = runSort(algorithm, source);

    resultBlock.textContent =
        `Початкові дані:\n${formatItems(source)}\n\n` +
        `Результат (${algorithmNames[algorithm]}):\n${formatItems(result.items)}\n\n` +
        `Порівнянь: ${result.comparisons}\n` +
        `Перестановок (зсувів): ${result.moves}\n` +
        `Час: ${result.time.toFixed(3)} мс`;
}

function showAllSorts(){
    const source = getSelectedData();
    const algorithms = ["insertion", "bubble", "selection", "shell", "quick"];
    const rows = [];

    for(const algorithm of algorithms){
        const result = runSort(algorithm, source);
        rows.push({
            name: algorithmNames[algorithm],
            amount: source.length,
            comparisons: result.comparisons,
            moves: result.moves,
            time: result.time
        });
    }

    statisticsBody.innerHTML = "";
    for(const row of rows){
        const tableRow = document.createElement("tr");
        tableRow.innerHTML =
            `<td>${row.name}</td>` +
            `<td>${row.amount}</td>` +
            `<td>${row.comparisons}</td>` +
            `<td>${row.moves}</td>` +
            `<td>${row.time.toFixed(3)}</td>`;
        statisticsBody.appendChild(tableRow);
    }

    reportText = "Вид сортування\tКількість елементів\tПорівняння\tПерестановки (зсуви)\tЧас, мс\n";
    for(const row of rows){
        reportText += `${row.name}\t${row.amount}\t${row.comparisons}\t${row.moves}\t${row.time.toFixed(3)}\n`;
    }

    downloadButton.disabled = false;
    resultBlock.textContent = "Таблицю характеристик сформовано. Її можна завантажити у файл кнопкою вище.";
}

function downloadReport(){
    const file = new Blob([reportText], {type: "text/plain;charset=utf-8"});
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "sorting-results.txt";
    link.click();
    URL.revokeObjectURL(link.href);
}

function readCustomFile(event){
    const file = event.target.files[0];
    if(!file) return;

    const reader = new FileReader();
    reader.onload = function(){
        try {
            const loadedData = JSON.parse(reader.result);
            if(!Array.isArray(loadedData)) throw new Error();

            if(dataTypeSelect.value === "records"){
                records = loadedData;
            } else {
                numbers = loadedData;
            }

            updateSourceStatus();
            resultBlock.textContent = "Власний файл успішно прочитано.";
        } catch(error){
            resultBlock.textContent = "Помилка: файл має містити JSON-масив обраного типу даних.";
        }
    };
    reader.readAsText(file);
}

dataTypeSelect.addEventListener("change", updateAmountOptions);
fileInput.addEventListener("change", readCustomFile);
document.getElementById("sortButton").addEventListener("click", showOneSort);
document.getElementById("allButton").addEventListener("click", showAllSorts);
downloadButton.addEventListener("click", downloadReport);

updateAmountOptions();
