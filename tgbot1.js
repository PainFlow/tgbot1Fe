

const TelegramBot = require('node-telegram-bot-api');

const token = '8535450137:AAFLw7wZ1JR5zucoS_vWeuIQOIWWHcM28Ro';
const bot = new TelegramBot(token, { polling: true });

bot.on('polling_error', (error) => {
  console.error('Polling error:', error);
});

class MessageManager {
  constructor(bot, pharmacistImage, clientImage) {
    this.bot = bot;
    this.pharmacistImage = pharmacistImage;
    this.clientImage = clientImage;
    this.photoCache = new Map();
  }
  
  async sendPharmacistMessage(chatId, text, options = {}) {
    try {
      await this.bot.sendPhoto(chatId, this.pharmacistImage, {
        parse_mode: 'Markdown'
      }).catch(err => console.error('Ошибка отправки фото фармацевта:', err));
      
      return await this.bot.sendMessage(
        chatId, 
        `💊 *Фармацевт:* ${text}`, 
        { ...options }
      );
    } catch (err) {
      console.error('Ошибка отправки сообщения фармацевта:', err);
    }
  }
  
  async sendClientMessage(chatId, text, nextAction = null) {
    try {
      await this.bot.sendPhoto(chatId, this.clientImage, {
        parse_mode: 'Markdown'
      }).catch(err => console.error('Ошибка отправки фото клиента:', err));
      
      await this.bot.sendMessage(
        chatId, 
        `👤 *Клиент:* ${text}`, 
        { }
      );
      
      if (nextAction) {
        setTimeout(nextAction, 1000);
      }
    } catch (err) {
      console.error('Ошибка в sendClientMessage:', err);
    }
  }
  
  async sendSystemMessage(chatId, text, options = {}) {
    try {
      return await this.bot.sendMessage(
        chatId, 
        `ℹ️ *Система:* ${text}`, 
        { parse_mode: 'Markdown', ...options }
      );
    } catch (err) {
      console.error('Ошибка отправки системного сообщения:', err);
    }
  }
  
  async sendOptions(chatId, text, keyboard) {
    try {
      await this.bot.sendPhoto(chatId, this.pharmacistImage, {
        parse_mode: 'Markdown'
      }).catch(err => console.error('Ошибка отправки фото фармацевта:', err));
      
      return await this.bot.sendMessage(
        chatId,
        `💊 *Фармацевт:* ${text}`,
        {
          reply_markup: {
            inline_keyboard: keyboard
          }
        }
      );
    } catch (err) {
      console.error('Ошибка отправки опций:', err);
    }
  }

  async sendWelcome(chatId, photoPath, caption) {
    try {
      await this.bot.sendPhoto(chatId, photoPath, { caption: caption });
    } catch (err) {
      console.error('Ошибка отправки приветственного фото:', err);
    }
  }
}

const msgManager = new MessageManager(
  bot,
  'Tools/IMAGE 2026-03-07 14:06:23.jpg',
  'Tools/IMAGE 2026-03-10 15:42:56.jpg'
);

const welcomeImage = 'Tools/Изображение.jpg';

const userStates = {};

const STATES = {
  AWAITING_START: 'awaiting_start'
};

const DIALOG_STEPS = {
  FERRITIN_START: 'ferritin_start',
  FERRITIN_HELP: 'ferritin_help',
  FERRITIN_SORBIFER: 'ferritin_sorbifer',
  FERRITIN_ENOUGH: 'ferritin_enough',
  FERRITIN_HOW_TO_TAKE: 'ferritin_how_to_take',
  FERRITIN_VITAMINS: 'ferritin_vitamins',
  FERRITIN_FINAL: 'ferritin_final'
};


function sendFerritinStart(chatId) {
  userStates[chatId] = DIALOG_STEPS.FERRITIN_START;
  msgManager.sendClientMessage(
    chatId,
    'Добрый день! У меня беда.... Сдала анализы.... а ферритин.... 10! Что делать???',
    () => {
      msgManager.sendOptions(
        chatId,
        '*Выберите, что ответить фармацевту:*\n\n1. Идти домой и продолжать пить кровь мужа\n2. Срочно на уколы\n3. Можем подобрать комплексное лечение для поднятия ферритина',
        [
          [{ text: '1. Идти домой...', callback_data: 'ferritin_start_opt1' }],
          [{ text: '2. Срочно на уколы', callback_data: 'ferritin_start_opt2' }],
          [{ text: '3. Комплексное лечение', callback_data: 'ferritin_start_opt3' }]
        ]
      );
    }
  );
}

function sendFerritinHelp(chatId) {
  userStates[chatId] = DIALOG_STEPS.FERRITIN_HELP;
  msgManager.sendClientMessage(chatId, 'Помогайте!', () => {
    msgManager.sendOptions(
      chatId,
      '*Выберите, что ответить фармацевту:*\n\n1. Тотема – препарат выбора. 2-х валентное железо быстро поднимет ферритин\n2. Хелатное железо – наиболее биодоступная форма',
      [
        [{ text: '1. Тотема', callback_data: 'ferritin_help_opt1' }],
        [{ text: '2. Хелатное железо', callback_data: 'ferritin_help_opt2' }]
      ]
    );
  });
}

function sendFerritinSorbifer(chatId) {
  userStates[chatId] = DIALOG_STEPS.FERRITIN_SORBIFER;
  msgManager.sendClientMessage(chatId, 'А я слышала, моя подружка Сорбифер пила.... что лучше?', () => {
    msgManager.sendOptions(
      chatId,
      '*Выберите, что ответить фармацевту:*\n\n1. Сорбифер можно тоже рассмотреть, он неплох\n2. Гораздо эффективнее хелатное железо\n3. Конечно лучше Swiss, это же СТМ',
      [
        [{ text: '1. Сорбифер неплох', callback_data: 'ferritin_sorbifer_opt1' }],
        [{ text: '2. Хелатное железо лучше', callback_data: 'ferritin_sorbifer_opt2' }],
        [{ text: '3. Swiss лучше, потому что СТМ', callback_data: 'ferritin_sorbifer_opt3' }]
      ]
    );
  });
}

// Шаг 4: Клиент "Этого хватит?"
function sendFerritinEnough(chatId) {
  userStates[chatId] = DIALOG_STEPS.FERRITIN_ENOUGH;
  msgManager.sendClientMessage(chatId, 'Этого хватит?', () => {
    msgManager.sendOptions(
      chatId,
      '*Выберите, что ответить фармацевту:*\n\n1. Да, этого достаточно для быстрого поднятия ферритина\n2. Необходимо добавить витамин С, фолиевую кислоту и медь\n3. Необходимо добавить витамин В2',
      [
        [{ text: '1. Только железо', callback_data: 'ferritin_enough_opt1' }],
        [{ text: '2. + Витамин С, фолат, медь', callback_data: 'ferritin_enough_opt2' }],
        [{ text: '3. + Витамин В2', callback_data: 'ferritin_enough_opt3' }]
      ]
    );
  });
}

function sendFerritinHowToTake(chatId) {
  userStates[chatId] = DIALOG_STEPS.FERRITIN_HOW_TO_TAKE;
  msgManager.sendClientMessage(chatId, 'Ага, поняла, а как всё это пить?', () => {
    msgManager.sendOptions(
      chatId,
      '*Выберите, что ответить фармацевту:*\n\n1. Вечером после еды\n2. В обед до еды\n3. Утром натощак (при проблемах с ЖКТ – через 40-50 мин после еды)',
      [
        [{ text: '1. Вечером после еды', callback_data: 'ferritin_how_opt1' }],
        [{ text: '2. В обед до еды', callback_data: 'ferritin_how_opt2' }],
        [{ text: '3. Утром натощак', callback_data: 'ferritin_how_opt3' }]
      ]
    );
  });
}

function sendFerritinVitamins(chatId) {
  userStates[chatId] = DIALOG_STEPS.FERRITIN_VITAMINS;
  msgManager.sendClientMessage(chatId, 'Ок. А я витамины для волос пью, могу их вместе принимать?', () => {
    msgManager.sendOptions(
      chatId,
      '*Выберите, что ответить фармацевту:*\n\n1. Да, конечно, конкуренции нет. Железо ускоряет рост волос\n2. Если есть цинк, кальций, магний – разнести приём: железо утром, остальное после обеда/вечером',
      [
        [{ text: '1. Можно вместе', callback_data: 'ferritin_vitamins_opt1' }],
        [{ text: '2. Разнести приём', callback_data: 'ferritin_vitamins_opt2' }]
      ]
    );
  });
}

function sendFerritinFinal(chatId) {
  userStates[chatId] = DIALOG_STEPS.FERRITIN_FINAL;
  msgManager.sendClientMessage(chatId, 'Спасибо огромное! Упакуйте.', () => {
    msgManager.sendOptions(
      chatId,
      '*Выберите, что ответить фармацевту:*\n\n1. Хорошего дня!',
      [
        [{ text: '1. Завершить диалог', callback_data: 'ferritin_final_opt1' }]
      ]
    );
  });
}

bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  msgManager.sendWelcome(chatId, welcomeImage, 'Девушка с испуганным видом заходит в аптеку...')
    .then(() => {
      setTimeout(() => sendFerritinStart(chatId), 1000);
    });
});

bot.on('message', (msg) => {
  if (msg.text && msg.text.startsWith('/')) return;
  const chatId = msg.chat.id;
  if (msg.chat.type === 'private') {
    if (!userStates[chatId]) {
      bot.sendMessage(chatId, '👋 Привет! Нажми /start, чтобы начать работу с ботом.');
      userStates[chatId] = STATES.AWAITING_START;
    } else if (userStates[chatId] !== STATES.AWAITING_START) {
      bot.sendMessage(chatId, 'Пожалуйста, используйте кнопки для ответа.');
    }
  }
});

bot.on('callback_query', async (callbackQuery) => {
  const chatId = callbackQuery.message.chat.id;
  const data = callbackQuery.data;
  await bot.answerCallbackQuery(callbackQuery.id);

  const currentStep = userStates[chatId];
  
  if (data.startsWith('ferritin_start')) {
    if (currentStep !== DIALOG_STEPS.FERRITIN_START) {
      await msgManager.sendSystemMessage(chatId, 'Это сообщение устарело. Начните с /start');
      return;
    }
    handleFerritinStart(chatId, data);
  }
  else if (data.startsWith('ferritin_help')) {
    if (currentStep !== DIALOG_STEPS.FERRITIN_HELP) {
      await msgManager.sendSystemMessage(chatId, 'Это сообщение устарело. Начните с /start');
      return;
    }
    handleFerritinHelp(chatId, data);
  }
  else if (data.startsWith('ferritin_sorbifer')) {
    if (currentStep !== DIALOG_STEPS.FERRITIN_SORBIFER) {
      await msgManager.sendSystemMessage(chatId, 'Это сообщение устарело. Начните с /start');
      return;
    }
    handleFerritinSorbifer(chatId, data);
  }
  else if (data.startsWith('ferritin_enough')) {
    if (currentStep !== DIALOG_STEPS.FERRITIN_ENOUGH) {
      await msgManager.sendSystemMessage(chatId, 'Это сообщение устарело. Начните с /start');
      return;
    }
    handleFerritinEnough(chatId, data);
  }
  else if (data.startsWith('ferritin_how')) {
    if (currentStep !== DIALOG_STEPS.FERRITIN_HOW_TO_TAKE) {
      await msgManager.sendSystemMessage(chatId, 'Это сообщение устарело. Начните с /start');
      return;
    }
    handleFerritinHowToTake(chatId, data);
  }
  else if (data.startsWith('ferritin_vitamins')) {
    if (currentStep !== DIALOG_STEPS.FERRITIN_VITAMINS) {
      await msgManager.sendSystemMessage(chatId, 'Это сообщение устарело. Начните с /start');
      return;
    }
    handleFerritinVitamins(chatId, data);
  }
  else if (data.startsWith('ferritin_final')) {
    if (currentStep !== DIALOG_STEPS.FERRITIN_FINAL) {
      await msgManager.sendSystemMessage(chatId, 'Это сообщение устарело. Начните с /start');
      return;
    }
    handleFerritinFinal(chatId, data);
  }
});


function handleFerritinStart(chatId, data) {
  if (data === 'ferritin_start_opt1') {
    msgManager.sendPharmacistMessage(chatId, 'Идти домой и продолжать пить кровь мужа');
    setTimeout(() => {
      msgManager.sendSystemMessage(chatId, '❌ *Неверная консультация*. Так нельзя отвечать.');
      setTimeout(() => sendFerritinStart(chatId), 2000);
    }, 1500);
  } else if (data === 'ferritin_start_opt2') {
    msgManager.sendPharmacistMessage(chatId, 'Срочно на уколы');
    setTimeout(() => {
      msgManager.sendSystemMessage(chatId, '⚠️ *Неполный ответ*. Сначала нужно подобрать лечение.');
      setTimeout(() => sendFerritinStart(chatId), 2000);
    }, 1500);
  } else if (data === 'ferritin_start_opt3') {
    msgManager.sendPharmacistMessage(chatId, 'Можем подобрать комплексное лечение для поднятия ферритина');
    setTimeout(() => sendFerritinHelp(chatId), 2000);
  }
}

function handleFerritinHelp(chatId, data) {
  if (data === 'ferritin_help_opt1') {
    msgManager.sendPharmacistMessage(chatId, 'Тотема – препарат выбора. 2-х валентное железо быстро поднимет ферритин');
    setTimeout(() => {
      msgManager.sendSystemMessage(chatId, '2-ух валентное железо, в отличии от хелатной формы, хуже переносится ЖКТ.');
      setTimeout(() => sendFerritinHelp(chatId), 2000);
    }, 1500);
  } else if (data === 'ferritin_help_opt2') {
    msgManager.sendPharmacistMessage(chatId, 'Хелатное железо – наиболее биодоступная форма для усвоения и быстрого поднятия ферритина');
    setTimeout(() => sendFerritinSorbifer(chatId), 2000);
  }
}

function handleFerritinSorbifer(chatId, data) {
  if (data === 'ferritin_sorbifer_opt1') {
    msgManager.sendPharmacistMessage(chatId, 'Сорбифер можно тоже рассмотреть, он неплох');
    setTimeout(() => {
      msgManager.sendSystemMessage(chatId, '⚠️ *Неполный ответ*. Сорбифер окисляется, может вызывать побочные эффекты (металлический привкус, тошноту, запоры). Лучше предложить хелатное железо.');
      setTimeout(() => sendFerritinSorbifer(chatId), 2000);
    }, 1500);
  } else if (data === 'ferritin_sorbifer_opt2') {
    msgManager.sendPharmacistMessage(chatId, 'Гораздо эффективнее хелатное железо (очень быстрая биодоступность, не раздражает желудок, длительное высвобождение)');
    setTimeout(() => sendFerritinEnough(chatId), 2000);
  } else if (data === 'ferritin_sorbifer_opt3') {
    msgManager.sendPharmacistMessage(chatId, 'Конечно лучше Swiss, это же СТМ');
    setTimeout(() => {
      msgManager.sendSystemMessage(chatId, '❌ *Так не говорим, только думаем*. Неэтично.');
      setTimeout(() => sendFerritinSorbifer(chatId), 2000);
    }, 1500);
  }
}

function handleFerritinEnough(chatId, data) {
  if (data === 'ferritin_enough_opt1') {
    msgManager.sendPharmacistMessage(chatId, 'Да, этого достаточно для поднятия ферритина в быстрые сроки');
    setTimeout(() => {
      msgManager.sendSystemMessage(chatId, '⚠️ *Не полностью раскрыта проблема*. Нужны дополнительные компоненты для лучшего усвоения.');
      setTimeout(() => sendFerritinEnough(chatId), 2000);
    }, 1500);
  } else if (data === 'ferritin_enough_opt2') {
    msgManager.sendPharmacistMessage(
      chatId,
      'Необходимо добавить витамин С, фолиевую кислоту и медь. Витамин С увеличивает всасывание железа в 2-3 раза, витамин В12 и фолиевая кислота необходимы для правильного формирования эритроцитов, медь участвует в транспорте железа в ткани.'
    );
    setTimeout(() => sendFerritinHowToTake(chatId), 2000);
  } else if (data === 'ferritin_enough_opt3') {
    msgManager.sendPharmacistMessage(chatId, 'Необходимо добавить витамин В2');
    setTimeout(() => {
      msgManager.sendSystemMessage(chatId, '⚠️ *Немного перепутали витамины группы В*.');
      setTimeout(() => sendFerritinEnough(chatId), 2000);
    }, 1500);
  }
}

function handleFerritinHowToTake(chatId, data) {
  if (data === 'ferritin_how_opt1') {
    msgManager.sendPharmacistMessage(chatId, 'Вечером после еды');
    setTimeout(() => {
      msgManager.sendSystemMessage(chatId, '❌ *Ответ неверный*.');
      setTimeout(() => sendFerritinHowToTake(chatId), 2000);
    }, 1500);
  } else if (data === 'ferritin_how_opt2') {
    msgManager.sendPharmacistMessage(chatId, 'В обед до еды');
    setTimeout(() => {
      msgManager.sendSystemMessage(chatId, '❌ *Ответ неверный*.');
      setTimeout(() => sendFerritinHowToTake(chatId), 2000);
    }, 1500);
  } else if (data === 'ferritin_how_opt3') {
    msgManager.sendPharmacistMessage(
      chatId,
      'Утром натощак. Запиваем стаканом воды. 1-2 часа после не пьём чай, кофе, молоко!'
    );
    setTimeout(() => sendFerritinVitamins(chatId), 2000);
  }
}

function handleFerritinVitamins(chatId, data) {
  if (data === 'ferritin_vitamins_opt1') {
    msgManager.sendPharmacistMessage(chatId, 'Да, конечно, конкуренции среди них нет. Тем более хорошее железо увеличивает скорость роста волос');
    setTimeout(() => {
      msgManager.sendSystemMessage(chatId, '⚠️ *Ответ не совсем верный*. Цинк, кальций, магний могут мешать всасыванию железа. Лучше разнести приём.');
      setTimeout(() => sendFerritinVitamins(chatId), 2000);
    }, 1500);
  } else if (data === 'ferritin_vitamins_opt2') {
    msgManager.sendPharmacistMessage(
      chatId,
      'Если в составе витаминов для волос присутствует цинк, кальций, магний, то необходимо разнести время приёма препаратов. Железо – утром натощак, всё остальное – после обеда (кальций, цинк), вечером (магний).'
    );
    setTimeout(() => sendFerritinFinal(chatId), 2000);
  }
}

function handleFerritinFinal(chatId, data) {
  if (data === 'ferritin_final_opt1') {
    msgManager.sendPharmacistMessage(chatId, 'Хорошего дня!');
    setTimeout(() => {
      msgManager.sendSystemMessage(chatId, '✅ Диалог завершён. Спасибо!');
      userStates[chatId] = 'end';
    }, 1500);
  }
}

console.log('Бот для консультации по ферритину запущен...');