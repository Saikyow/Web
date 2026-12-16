const form = document.getElementById("pointForm");
const graphForm = document.getElementById("graphForm");
const yInput = document.getElementById("y");
const formError = document.getElementById("formError");
const radiusInputs = form.querySelectorAll('input[name="r"]');
const resultRows = document.querySelector("#resultTable tbody").rows;

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const xCenter = canvas.width / 2;
const yCenter = canvas.height / 2;
const unitScale = Math.min(canvas.width, canvas.height) / 8;

function getSelectedRadius() {
  const checked = form.querySelector('input[name="r"]:checked');
  return checked ? Number(checked.value) : null;
}

function drawArea(scale) {
  ctx.fillStyle = "#3296ef";

  // Слева сверху — прямоугольник шириной R/2 и высотой R.
  ctx.fillRect(xCenter - scale / 2, yCenter - scale, scale / 2, scale);

  // Справа сверху — четверть круга радиуса R.
  ctx.beginPath();
  ctx.moveTo(xCenter, yCenter);
  ctx.arc(xCenter, yCenter, scale, -Math.PI / 2, 0);
  ctx.closePath();
  ctx.fill();

  // Справа снизу — треугольник.
  ctx.beginPath();
  ctx.moveTo(xCenter, yCenter);
  ctx.lineTo(xCenter + scale, yCenter);
  ctx.lineTo(xCenter, yCenter + scale);
  ctx.closePath();
  ctx.fill();
}

function drawAxes(radius) {
  const xEnd = canvas.width - 12;
  const yTop = 12;

  ctx.strokeStyle = "#222";
  ctx.fillStyle = "#222";
  ctx.font = "13px sans-serif";
  ctx.beginPath();

  ctx.moveTo(12, yCenter);
  ctx.lineTo(xEnd, yCenter);
  ctx.moveTo(xEnd - 7, yCenter - 4);
  ctx.lineTo(xEnd, yCenter);
  ctx.lineTo(xEnd - 7, yCenter + 4);

  ctx.moveTo(xCenter, canvas.height - 12);
  ctx.lineTo(xCenter, yTop);
  ctx.moveTo(xCenter - 4, yTop + 7);
  ctx.lineTo(xCenter, yTop);
  ctx.lineTo(xCenter + 4, yTop + 7);

  ctx.fillText("x", xEnd - 4, yCenter - 9);
  ctx.fillText("y", xCenter + 9, yTop + 4);

  if (radius !== null) {
    const scale = radius * unitScale;
    const ticks = [
      [-1, "−R"],
      [-0.5, "−R/2"],
      [0.5, "R/2"],
      [1, "R"]
    ];

    for (const [ratio, label] of ticks) {
      const x = xCenter + ratio * scale;
      const y = yCenter - ratio * scale;

      ctx.moveTo(x, yCenter - 3);
      ctx.lineTo(x, yCenter + 3);
      ctx.moveTo(xCenter - 3, y);
      ctx.lineTo(xCenter + 3, y);

      ctx.fillText(label, x - ctx.measureText(label).width / 2, yCenter - 7);
      ctx.fillText(label, xCenter + 7, y + 4);
    }
  }

  ctx.stroke();
}

function drawSavedPoints(radius) {
  for (const row of resultRows) {
    const [xCell, yCell, rCell, hitCell] = row.cells;

    if (Number(rCell.textContent) !== radius) {
      continue;
    }

    const x = xCenter + Number(xCell.textContent) * unitScale;
    const y = yCenter - Number(yCell.textContent) * unitScale;
    const hit = hitCell.textContent.trim() === "Попадание";

    ctx.beginPath();
    ctx.arc(x, y, 4, 0, 2 * Math.PI);
    ctx.fillStyle = hit ? "green" : "red";
    ctx.fill();
  }
}

function drawGraph() {
  const radius = getSelectedRadius();
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (radius !== null) {
    drawArea(radius * unitScale);
  }

  drawAxes(radius);

  if (radius !== null) {
    drawSavedPoints(radius);
  }
}

for (const input of radiusInputs) {
  input.addEventListener("change", () => {
    if (input.checked) {
      for (const other of radiusInputs) {
        if (other !== input) {
          other.checked = false;
        }
      }
    }

    formError.textContent = "";
    drawGraph();
  });
}

form.addEventListener("submit", event => {
  const rawY = yInput.value.trim().replace(",", ".");
  const y = Number(rawY);
  formError.textContent = "";

  if (!form.querySelector('input[name="x"]:checked')) {
    formError.textContent = "Выберите хотя бы одно значение X.";
  } else if (!/^-?\d+(\.\d+)?$/.test(rawY) || y <= -3 || y >= 3) {
    formError.textContent = "Введите Y в интервале (−3; 3).";
  } else if (getSelectedRadius() === null) {
    formError.textContent = "Выберите R.";
  }

  if (formError.textContent) {
    event.preventDefault();
    return;
  }

  yInput.value = rawY;
});

canvas.addEventListener("click", event => {
  const radius = getSelectedRadius();

  if (radius === null) {
    formError.textContent = "Невозможно определить координаты. Выберите R.";
    radiusInputs[0].focus();
    return;
  }

  const bounds = canvas.getBoundingClientRect();
  const pixelX = (event.clientX - bounds.left) * canvas.width / bounds.width;
  const pixelY = (event.clientY - bounds.top) * canvas.height / bounds.height;
  const x = (pixelX - xCenter) / unitScale;
  const y = (yCenter - pixelY) / unitScale;

  graphForm.elements.namedItem("x").value = x.toFixed(6);
  graphForm.elements.namedItem("y").value = y.toFixed(6);
  graphForm.elements.namedItem("r").value = String(radius);
  graphForm.requestSubmit();
});

drawGraph();