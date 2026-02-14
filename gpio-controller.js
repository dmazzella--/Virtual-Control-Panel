// npm install express
const express = require("express");
const { exec } = require("child_process");

const app = express();
app.use(express.json());
app.use(express.static("public"));


function isValidButton(button) {
  return Number.isInteger(button) && button >= 1 && button <= 16;
}

function isValidValue(value) {
  return value === "on" || value === "off";
}

function runGpioCommand(pin, value) {
  return new Promise((resolve, reject) => {
    const gpioValue = value === "on" ? 1 : 0;
    const cmd = `timeout .01s gpioset -c gpiochip0 ${pin}=${gpioValue}`;
    exec(cmd, (error, stdout, stderr) => {
      if (error) return reject(stderr || error.message);
      resolve(stdout);
    });
  });
}

app.post("/gpio", async (req, res) => {
  try {
    const { button, value } = req.body;

    if (!isValidButton(button)) {
      return res.status(400).json({ error: "button must be 1–16" });
    }

    if (!isValidValue(value)) {
      return res.status(400).json({ error: "value must be 'on' or 'off'" });
    }


    await runGpioCommand(button, value);

    res.json({
      success: true,
      button,
      pin,
      value
    });

  } catch (err) {
    res.status(500).json({
      error: "GPIO execution failed",
      detail: err.toString()
    });
  }
});

app.listen(3000, () => {
  console.log("GPIO controller running on port 3000");
});
