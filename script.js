class Calculator {
    constructor(previousOperandTextElement, currentOperandTextElement) {
        this.previousOperandTextElement = previousOperandTextElement;
        this.currentOperandTextElement = currentOperandTextElement;
        this.clear();
    }

    clear() {
        this.currentOperand = '';
        this.previousOperand = '';
        this.operation = undefined;
        this.shouldResetScreen = false;
    }

    delete() {
        if (this.currentOperand === 'Error') {
            this.clear();
            return;
        }
        if (this.shouldResetScreen) return;
        this.currentOperand = this.currentOperand.toString().slice(0, -1);
    }

    appendNumber(number) {
        if (this.currentOperand === 'Error' || this.shouldResetScreen) {
            this.currentOperand = '';
            this.shouldResetScreen = false;
        }
        if (number === '.' && this.currentOperand.includes('.')) return;
        this.currentOperand = this.currentOperand.toString() + number.toString();
    }

    chooseOperation(operation) {
        if (this.currentOperand === '') return;
        if (this.currentOperand === 'Error') return;
        if (this.previousOperand !== '') {
            this.compute();
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '';
        this.shouldResetScreen = false;
    }

    chooseScientific(operation) {
        if (this.currentOperand === 'Error') return;

        // Handle constants directly
        if (operation === 'pi') {
            this.currentOperand = Math.PI;
            this.shouldResetScreen = true;
            return;
        }
        if (operation === 'e') {
            this.currentOperand = Math.E;
            this.shouldResetScreen = true;
            return;
        }

        // Handle binary scientific operations (pow)
        if (operation === 'pow') {
            this.chooseOperation('^');
            return;
        }

        // Handle unary operations immediately
        let current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;

        let computation;
        switch (operation) {
            case 'sin':
                computation = Math.sin(current);
                break;
            case 'cos':
                computation = Math.cos(current);
                break;
            case 'tan':
                computation = Math.tan(current);
                break;
            case 'log':
                computation = Math.log10(current);
                break;
            case 'ln':
                computation = Math.log(current);
                break;
            case 'sqrt':
                if (current < 0) {
                    computation = 'Error';
                } else {
                    computation = Math.sqrt(current);
                }
                break;
            case 'square':
                computation = Math.pow(current, 2);
                break;
            case 'inv':
                if (current === 0) {
                    computation = 'Error';
                } else {
                    computation = 1 / current;
                }
                break;
            case 'factorial':
                if (current < 0 || !Number.isInteger(current)) {
                    computation = 'Error';
                } else {
                    computation = this.factorial(current);
                }
                break;
            default:
                return;
        }

        this.currentOperand = computation;
        this.shouldResetScreen = true; // Ready for new input, or chain ops
        this.operation = undefined;
        this.previousOperand = '';
    }

    factorial(n) {
        if (n === 0 || n === 1) return 1;
        let result = 1;
        for (let i = 2; i <= n; i++) result *= i;
        return result;
    }

    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        if (isNaN(prev) || isNaN(current)) return;

        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '*':
                computation = prev * current;
                break;
            case '÷':
                if (current === 0) {
                    computation = 'Error';
                } else {
                    computation = prev / current;
                }
                break;
            case '^':
                computation = Math.pow(prev, current);
                break;
            default:
                return;
        }

        this.currentOperand = computation;
        this.operation = undefined;
        this.previousOperand = '';
        this.shouldResetScreen = true;
    }

    getDisplayNumber(number) {
        if (number === 'Error') return number;
        if (number === undefined || number === null) return ''; // Handle potential undefined
        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];

        let integerDisplay;
        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            integerDisplay = integerDigits.toLocaleString('en', { maximumFractionDigits: 0 });
        }

        if (decimalDigits != null) {
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            // Handle scientific notation for large/small numbers automatically if toLocaleString fails or for simplicity?
            // Existing logic is good for standard inputs.
            return integerDisplay;
        }
    }

    updateDisplay() {
        if (this.currentOperand === 'Error') {
            this.currentOperandTextElement.innerText = 'Error';
        } else {
            this.currentOperandTextElement.innerText = this.getDisplayNumber(this.currentOperand);
        }

        if (this.operation != null) {
            this.previousOperandTextElement.innerText =
                `${this.getDisplayNumber(this.previousOperand)} ${this.operation}`;
        } else {
            this.previousOperandTextElement.innerText = '';
        }
    }
}

const numberButtons = document.querySelectorAll('[data-number]');
const operationButtons = document.querySelectorAll('[data-operation]');
const scientificButtons = document.querySelectorAll('[data-scientific]');
const equalsButton = document.querySelector('[data-equals]');
const deleteButton = document.querySelector('[data-delete]');
const allClearButton = document.querySelector('[data-all-clear]');
const previousOperandTextElement = document.querySelector('[data-previous-operand]');
const currentOperandTextElement = document.querySelector('[data-current-operand]');

const calculator = new Calculator(previousOperandTextElement, currentOperandTextElement);

// Event Listeners
numberButtons.forEach(button => {
    button.addEventListener('click', () => {
        calculator.appendNumber(button.innerText);
        calculator.updateDisplay();
    });
});

operationButtons.forEach(button => {
    button.addEventListener('click', () => {
        calculator.chooseOperation(button.getAttribute('data-operation'));
        calculator.updateDisplay();
    });
});

scientificButtons.forEach(button => {
    button.addEventListener('click', () => {
        calculator.chooseScientific(button.getAttribute('data-scientific'));
        calculator.updateDisplay();
    });
});

equalsButton.addEventListener('click', () => {
    calculator.compute();
    calculator.updateDisplay();
});

allClearButton.addEventListener('click', () => {
    calculator.clear();
    calculator.updateDisplay();
});

deleteButton.addEventListener('click', () => {
    calculator.delete();
    calculator.updateDisplay();
});

// Event Listener for Keyboard
document.addEventListener('keydown', (e) => {
    // Prevent default action for some keys to avoid side effects
    if (e.key === 'Enter') e.preventDefault();

    if ((e.key >= 0 && e.key <= 9) || e.key === '.') {
        calculator.appendNumber(e.key);
        calculator.updateDisplay();
    }

    if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '^') {
        calculator.chooseOperation(e.key);
        calculator.updateDisplay();
    }

    if (e.key === '/') {
        calculator.chooseOperation('÷');
        calculator.updateDisplay();
    }

    if (e.key === 'Enter' || e.key === '=') {
        calculator.compute();
        calculator.updateDisplay();
    }

    if (e.key === 'Backspace') {
        calculator.delete();
        calculator.updateDisplay();
    }

    if (e.key === 'Escape') {
        calculator.clear();
        calculator.updateDisplay();
    }
});
