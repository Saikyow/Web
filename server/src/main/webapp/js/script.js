const canvas = document.getElementById("canvas")
const STORAGE_KEY = "lab2-504864";

const Y_MIN = -3;
const Y_MAX = 5;
const Y_MAX_LENGTH = 10;
const NUMBER_PATTERN = /^-?\d+(\.\d+)?$/;

const selectedR = document.getElementById("r");
const form = document.getElementById('pointForm');
const tableBody = document.querySelector('#resultTable tbody');
const xError = document.getElementById("xError")
const yError = document.getElementById("yError")
const serverError = document.getElementById("serverError")
const clearResultsButton = document.getElementById("clearResults")
const rError = document.getElementById("rError")

const ctx = canvas.getContext("2d")

let xEnd;
let yCenter;
let xCenter;
let unitScale;

function resizeCanvas() {
  canvas.width = canvas.clientWidth;
  canvas.height = canvas.clientHeight;

  xEnd = canvas.width;
  yCenter = canvas.height / 2;
  xCenter = canvas.width / 2;

  unitScale = Math.min(canvas.width, canvas.height) / 12;

  redrawGraph();
}

function loadSavedResults() {
  const savedResults = localStorage.getItem(STORAGE_KEY);
  return savedResults ? JSON.parse(savedResults) : [];
}

function saveResult(result){
  addResultToTable(result);
  const results = [...loadSavedResults(), result];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(results));
}

// Отрисовка
function drawGraph(r) {
  const scale = r * unitScale;
  const half = scale / 2;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#3296ef";
  ctx.strokeStyle = "black";


  // Справа сверху — четверть круга радиуса R/2.
  ctx.beginPath();
  ctx.moveTo(xCenter, yCenter);
  ctx.arc(xCenter, yCenter, half, -Math.PI / 2, 0);
  ctx.closePath();
  ctx.fill();

  // Слева снизу — треугольник с вершинами (−R, 0), (0, 0), (0, −R).
  ctx.beginPath();
  ctx.moveTo(xCenter - scale, yCenter);
  ctx.lineTo(xCenter, yCenter);
  ctx.lineTo(xCenter, yCenter + scale);
  ctx.closePath();
  ctx.fill();

  // Справа снизу — прямоугольник от (0, 0) до (R, −R).
  ctx.fillRect(xCenter, yCenter, scale, scale);

  // Оси и стрелки.
  ctx.strokeStyle = "black";
  ctx.fillStyle = "black";
  ctx.beginPath();

  ctx.moveTo(0, yCenter);
  ctx.lineTo(xEnd - 2, yCenter);
  ctx.moveTo(xEnd - 10, yCenter - 4);
  ctx.lineTo(xEnd - 2, yCenter);
  ctx.lineTo(xEnd - 10, yCenter + 4);

  ctx.moveTo(xCenter, canvas.height);
  ctx.lineTo(xCenter, 2);
  ctx.moveTo(xCenter - 4, 10);
  ctx.lineTo(xCenter, 2);
  ctx.lineTo(xCenter + 4, 10);

  ctx.stroke();

  ctx.font = "14px sans-serif";
  ctx.fillText("x", xEnd - 12, yCenter - 8);
  ctx.fillText("y", xCenter + 8, 14);

  drawAxisLabels(scale);
}

function drawAxisLabels(scale) {
  const ticks = [
    { label: "-R", offset: -scale },
    { label: "-R/2", offset: -scale / 2 },
    { label: "R/2", offset: scale / 2 },
    { label: "R", offset: scale }
  ];

  ctx.save();
  ctx.fillStyle = "black";
  ctx.strokeStyle = "black";
  ctx.font = "12px sans-serif";
  ctx.beginPath();

  for (const { label, offset } of ticks) {
    const x = xCenter + offset;
    const y = yCenter - offset;

    ctx.moveTo(x, yCenter - 3);
    ctx.lineTo(x, yCenter + 3);
    ctx.moveTo(xCenter - 3, y);
    ctx.lineTo(xCenter + 3, y);

    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(label, x, yCenter - 5);

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(label, xCenter + 6, y);
  }

  ctx.stroke();
  ctx.restore();
}

function drawPoint(pointX, pointY, hit) {
  ctx.beginPath();
  ctx.arc(pointX, pointY, 5, 0, Math.PI * 2);
  if (hit){
    ctx.fillStyle = "green";
  }else {
    ctx.fillStyle = "red";
  }
  ctx.fill();
}

function addResultToTable(result) {
  const row = document.createElement("tr");

  const xCell = row.insertCell();
  xCell.textContent = result.x;

  const yCell = row.insertCell();
  yCell.textContent = result.y;

  const rCell = row.insertCell();
  rCell.textContent = result.r;

  const hitCell = row.insertCell();
  hitCell.textContent = result.hit ? "Попадание" : "Промах";

  const dateCell = row.insertCell();
  dateCell.textContent = new Date(result.currentTime).toLocaleString("ru-RU");

  const executionCell = row.insertCell();
  executionCell.textContent = `${(result.executionTimeNs / 1000).toFixed(1)} мкс`;

  for (const cell of row.cells){
    cell.classList.add("results__cell")
  }

  tableBody.appendChild(row);
}

function loadResults() {
  loadSavedResults().forEach(result => {
    addResultToTable(result);
  });
}

function drawResultPoint(result) {
  const pointX = xCenter + result.x * unitScale;
  const pointY = yCenter - result.y * unitScale;

  drawPoint(pointX, pointY, result.hit);
}

function drawSavedPoints(currentR) {
  for (const row of tableBody.rows) {
    const [xCell, yCell, rCell, hitCell] = row.cells;

    if (Number(rCell.textContent) === currentR) {
      drawResultPoint({
        x: Number(xCell.textContent),
        y: Number(yCell.textContent),
        hit: hitCell.textContent.trim() === "Попадание"
      });
    }
  }
}

function clearResults() {
  const url = new URL(form.action);
  url.searchParams.set("clear", "true");
  window.location.assign(url);
}

function smartSelect(event) {
  const isSelected = (event.metaKey || event.ctrlKey) && event.code === "KeyA" &&
    !event.altKey && !event.shiftKey;

  if (!isSelected) {
    return;
  }

  const activeElement = document.activeElement;

  if (
    activeElement &&
    activeElement.matches("input, textarea, select")
  ){
    return;
  }

  const table = document.getElementById("resultTable");
  const selection = window.getSelection();

  if (!selection || !table) {
    return;
  }

  event.preventDefault();

  const range = document.createRange();
  range.selectNodeContents(table);

  selection.removeAllRanges();
  selection.addRange(range);
}

// Возвращает текст ошибки или null, если Y корректен
function validateY(rawY) {
  if (rawY === "") {
    return "Введите Y";
  }
  if (rawY.length > Y_MAX_LENGTH) {
    return `Y не длиннее ${Y_MAX_LENGTH} символов`;
  }
  if (!NUMBER_PATTERN.test(rawY)) {
    return "Y должен быть числом, например -1.5";
  }
  const y = Number(rawY);
  if (y <= Y_MIN || y >= Y_MAX) {
    return `Y должен быть в интервале (${Y_MIN}; ${Y_MAX})`;
  }
  return null;
}

function validateR(rawR) {
  if (rawR === "") {
    return "Введите R"
  }
  if (rawR.length > 10) {
    return `R не длиннее 10 символов`;
  }
  if (!NUMBER_PATTERN.test(rawR)) {
    return "R должен быть числом, например 3.5";
  }

  const r = Number(rawR);
  if (r <= 1 || r >= 4) {
    return "R должен быть в интервале (1; 4)";
  }

  return null;
}

function redrawGraph() {
  const rawR = selectedR.value.trim().replace(",", ".");

  if (validateR(rawR) !== null) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    return;
  }

  const r = Number(rawR);
  drawGraph(r);
  drawSavedPoints(r);
}

form.addEventListener("submit", (event) =>{
  xError.textContent = "";
  yError.textContent = "";
  serverError.textContent = "";
  rError.textContent = "";

  const selectedX = document.querySelector('input[name="x"]:checked');
  const yInput = document.querySelector('input[name="y"]');
  const rawR = selectedR.value.trim().replace(",", ".");
  const rErrorMessage = validateR(rawR);

  if (rErrorMessage !== null) {
    event.preventDefault();
    rError.textContent = rErrorMessage;
    return;
  }

  if (selectedX === null ){
    event.preventDefault();
    xError.textContent = "Выберите X";
    return;
  }

  const rawY = yInput.value.trim().replace(",", ".");
  const yErrorMessage = validateY(rawY);
  if (yErrorMessage !== null) {
    event.preventDefault();
    yError.textContent = yErrorMessage;
    return;
  }

   yInput.value = rawY;
   selectedR.value = rawR;
});

selectedR.addEventListener("input", redrawGraph);

window.addEventListener("resize", resizeCanvas);

clearResultsButton.addEventListener("click", clearResults);
document.addEventListener("keydown", smartSelect)

canvas.addEventListener("click", event => {
  const rawR = selectedR.value.trim().replace(",", ".");
  const radiusError = validateR(rawR);

  if (radiusError !== null) {
    rError.textContent = `Невозможно определить координаты. ${radiusError}`;
    selectedR.focus();
    return;
  }

  rError.textContent = "";

  const bounds = canvas.getBoundingClientRect();
  const pixelX = (event.clientX - bounds.left) * canvas.width / bounds.width;
  const pixelY = (event.clientY - bounds.top) * canvas.height / bounds.height;

  const x = (pixelX - xCenter) / unitScale;
  const y = (yCenter - pixelY) / unitScale;

  const url = new URL(form.action);
  url.searchParams.set("x", x.toFixed(6));
  url.searchParams.set("y", y.toFixed(6));
  url.searchParams.set("r", rawR);
  url.searchParams.set("source", "graph");

  window.location.assign(url);
});

const returnRadius = new URLSearchParams(window.location.search).get("radius");

if (returnRadius !== null && validateR(returnRadius) === null) {
  selectedR.value = returnRadius;
}

resizeCanvas();
// loadResults();
