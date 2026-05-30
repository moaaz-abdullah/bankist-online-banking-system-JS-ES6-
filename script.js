'use strict';

/////////////////////////////////////////////////
/////////////////////////////////////////////////
// BANKIST APP

/////////////////////////////////////////////////
// Data

// DIFFERENT DATA! Contains movement dates, currency and locale

const account1 = {
  owner: 'Jonas Schmedtmann',
  movements: [200, 455.23, -306.5, 25000, -642.21, -133.9, 79.97, 1300],
  interestRate: 1.2,
  pin: 1111,
  movementsDates: [
    '2019-11-18T21:31:17.178Z',
    '2019-12-23T07:42:02.383Z',
    '2020-01-28T09:15:04.904Z',
    '2020-04-01T10:17:24.185Z',
    '2026-03-09T14:11:59.604Z',
    '2026-03-10T17:01:17.194Z',
    '2026-03-11T23:36:17.929Z',
    '2026-03-12T10:51:36.790Z',
  ],
  currency: 'EUR',
  locale: 'en-US',
};

const account2 = {
  owner: 'Jessica Davis',
  movements: [5000, 3400, -150, -790, -3210, -1000, 8500, -30],
  interestRate: 1.5,
  pin: 2222,
  movementsDates: [
    '2019-11-01T13:15:33.035Z',
    '2019-11-30T09:48:16.867Z',
    '2019-12-25T06:04:23.907Z',
    '2020-01-25T14:18:46.235Z',
    '2020-02-05T16:33:06.386Z',
    '2020-04-10T14:43:26.374Z',
    '2020-06-25T18:49:59.371Z',
    '2026-03-13T12:01:20.894Z',
  ],
  currency: 'USD',
  locale: 'en-US',
};

const account3 = {
  owner: 'Moaaz Abdullah',
  movements: [200, 455.23, 2432, 22340, -232.21, 1233.9, 279.97, 1900],
  interestRate: 1.2,
  pin: 1111,
  movementsDates: [
    '2026-01-18T21:31:17.178Z',
    '2019-12-23T07:42:02.383Z',
    '2020-01-28T09:15:04.904Z',
    '2020-04-01T10:17:24.185Z',
    '2026-03-09T14:11:59.604Z',
    '2026-03-14T17:01:17.194Z',
    '2026-03-12T23:36:17.929Z',
    '2026-03-13T10:51:36.790Z',
  ],
  currency: 'EGP',
  locale: 'ar-EG',
};

const accounts = [account1, account2, account3];
// --- HELPER FUNCTIONS ---

const displayStatusMessage = (message, color = '#333') => {
  labelWelcome.textContent = message;
  labelWelcome.style.color = color;
};

const resetWelcomeMessage = (account, delay = 3000) => {
  setTimeout(() => {
    displayStatusMessage(`Welcome back, ${account.owner.split(' ')[0]}`);
  }, delay);
};

// Format currency 
const formattedMovs = function (value, locale, currency) {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency
  }).format(value)
}

// Clear inputs and blur  
const clearInputs = (...inputs) => {
  inputs.forEach(input => {
    input.value = '';
    input.blur();
  });
};

// SELECTORS
const $ = selector => document.querySelector(selector);

const
  labelWelcome = $('.welcome'),
  labelDate = $('.date'),
  labelBalance = $('.balance__value'),
  labelSumIn = $('.summary__value--in'),
  labelSumOut = $('.summary__value--out'),
  labelSumInterest = $('.summary__value--interest'),
  labelTimer = $('.timer'),
  containerApp = $('.app'),
  containerMovements = $('.movements'),
  btnLogin = $('.login__btn'),
  btnTransfer = $('.form__btn--transfer'),
  btnLoan = $('.form__btn--loan'),
  btnClose = $('.form__btn--close'),
  btnSort = $('.btn--sort'),
  inputLoginUsername = $('.login__input--user'),
  inputLoginPin = $('.login__input--pin'),
  inputTransferTo = $('.form__input--to'),
  inputTransferAmount = $('.form__input--amount'),
  inputLoanAmount = $('.form__input--loan-amount'),
  inputCloseUsername = $('.form__input--user'),
  inputClosePin = $('.form__input--pin'),
  noteLabel = $('.note')

// --- CORE FUNCTIONS ---

// display movements
const displayMovements = (acc, sort = false) => {
  containerMovements.innerHTML = '';
  const combinedMovs = acc.movements.map((mov, i) => ({
    movement: mov,
    movementsDate: acc.movementsDates[i],
  }));
  if (sort) combinedMovs.sort((a, b) => a.movement - b.movement);
  combinedMovs.forEach((obj, i) => {
    const { movement, movementsDate } = obj;
    const type = movement > 0 ? 'deposit' : 'withdrawal';
    const date = new Date(movementsDate);
    const dateStr = formatMovementDate(date, acc.locale);
    const html = `
      <div class="movements__row">
        <div class="movements__type movements__type--${type}">${i + 1} ${type}</div>
        <div class="movements__date">${dateStr}</div>
        <div class="movements__value">${formattedMovs(movement, acc.locale, acc.currency)}</div>
      </div>`;
    containerMovements.insertAdjacentHTML('afterbegin', html);
  });
};
const calcDisplayBalance = (acc) => {
  acc.balance = acc.movements.reduce((acc, mov) => acc + mov, 0);
  labelBalance.textContent = formattedMovs(acc.balance, acc.locale, acc.currency);
};

const calcDisplaySummary = (acc) => {
  const incomes = acc.movements.filter(mov => mov > 0).reduce((acc, mov) => acc + mov, 0);
  labelSumIn.textContent = formattedMovs(incomes, acc.locale, acc.currency);
  const out = acc.movements.filter(mov => mov < 0).reduce((acc, mov) => acc + mov, 0);
  labelSumOut.textContent = formattedMovs(Math.abs(out), acc.locale, acc.currency);
  const interest = acc.movements
    .filter(mov => mov > 0)
    .map(deposit => (deposit * acc.interestRate) / 100)
    .filter(int => int >= 1)
    .reduce((acc, int) => acc + int, 0);
  labelSumInterest.textContent = formattedMovs(interest, acc.locale, acc.currency);
};

const createUserNames = (accs) => {
  accs.forEach(acc => {
    acc.username = acc.owner.toLowerCase().split(' ').map(name => name[0]).join('');
  });
};
createUserNames(accounts);

const updateUI = (acc) => {
  displayMovements(acc);
  calcDisplayBalance(acc);
  calcDisplaySummary(acc);
};

// log out timer
const startLogoutTimer = () => {
  const tick = () => {
    const sec = String(time % 60).padStart(2, 0);
    const min = String(Math.trunc(time / 60)).padStart(2, 0);
    labelTimer.textContent = `${min}:${sec}`;
    if (time === 0) {
      clearInterval(timer);
      containerApp.style.opacity = 0;
      labelWelcome.textContent = 'Log in to get started';
    }
    time--;
  }
  let time = 60;
  tick();
  const timer = setInterval(tick, 1000);
  return timer;
}

// Login
let currentAccount, timer;
btnLogin.addEventListener('click', (e) => {
  e.preventDefault();
  currentAccount = accounts.find(acc => acc.username === inputLoginUsername.value);
  if (currentAccount?.pin === +(inputLoginPin.value)) {
    // UI & Message
    labelWelcome.textContent = `Welcome back, ${currentAccount.owner.split(' ')[0]}`;
    labelWelcome.style.color = '#333';
    containerApp.style.opacity = 100;
    const options = {
      minute: 'numeric',
      hour: '2-digit',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      weekday: 'long'
    };
    const now = new Date();
    labelDate.textContent = new Intl.DateTimeFormat(currentAccount.locale, options).format(now)
    clearInputs(inputLoginUsername, inputLoginPin);
    if (timer) clearInterval(timer)
    timer = startLogoutTimer();
    updateUI(currentAccount);
  } else {
    labelWelcome.textContent = 'Wrong credentials!';
    labelWelcome.style.color = 'red';
  }
});

// Date
const formatMovementDate = (date, locale) => {
  const calcDaysPassed = (date1, date2) => Math.round(Math.abs(
    date2 - date1) / (1000 * 60 * 60 * 24))
  const daysPassed = calcDaysPassed(new Date(), date)
  let dateDisplay;

  if (daysPassed === 0) dateDisplay = 'Today'
  else if (daysPassed === 1) dateDisplay = 'Yesterday'
  else if (daysPassed <= 7) dateDisplay = `${daysPassed} days ago`
  else {
    return new Intl.DateTimeFormat(locale).format(date)
  }
  return dateDisplay
}

// --- EVENT HANDLERS ---

// 1. Transfer
btnTransfer.addEventListener('click', (e) => {
  e.preventDefault();
  const amount = +inputTransferAmount.value;
  const receiverAcc = accounts.find(acc => acc.username === inputTransferTo.value);
  clearInputs(inputTransferAmount, inputTransferTo);
  if (amount > 0 && receiverAcc && currentAccount.balance >= amount && receiverAcc?.username !== currentAccount.username) {
    displayStatusMessage('Wait until approval...', '#b80000');
    setTimeout(() => {
      currentAccount.movements.push(-amount);
      receiverAcc.movements.push(amount)
      const now = new Date().toISOString();
      currentAccount.movementsDates.push(now);
      receiverAcc.movementsDates.push(now);
      clearInterval(timer);
      timer = startLogoutTimer();
      updateUI(currentAccount);
      displayStatusMessage(`Transfer to ${receiverAcc.owner.split(' ')[0]} Done!`);
      resetWelcomeMessage(currentAccount);
    }, 5000);
  } else {
    displayStatusMessage('Invalid transfer details!', 'red');
  }
});

// 2. Loan
btnLoan.addEventListener('click', (e) => {
  e.preventDefault();
  const amount = Math.floor(inputLoanAmount.value);
  clearInputs(inputLoanAmount);
  if (amount > 0 && currentAccount.movements.some(mov => mov >= amount * 0.1)) {
    displayStatusMessage('Wait until approval...', '#b80000');
    setTimeout(() => {
      currentAccount.movements.push(amount);
      currentAccount.movementsDates.push(new Date().toISOString());
      clearInterval(timer);
      timer = startLogoutTimer();
      updateUI(currentAccount);
      displayStatusMessage(`Loan Approved, ${currentAccount.owner.split(' ')[0]}!`);
      resetWelcomeMessage(currentAccount);
    }, 5000);
  } else {
    displayStatusMessage('Loan denied! Amount too high.', 'red');
  }
});

// Close Account
btnClose.addEventListener('click', (e) => {
  e.preventDefault();
  if (inputCloseUsername.value === currentAccount.username && +(inputClosePin.value) === currentAccount.pin) {
    const index = accounts.findIndex(acc => acc.username === currentAccount.username);
    accounts.splice(index, 1);
    containerApp.style.opacity = 0;
    labelWelcome.textContent = 'Log in to get started';
  }
  clearInputs(inputCloseUsername, inputClosePin);
});

// Sort
let sorted = false;
btnSort.addEventListener('click', (e) => {
  e.preventDefault();
  displayMovements(currentAccount, !sorted);
  sorted = !sorted;
});
