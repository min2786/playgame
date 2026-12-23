import { mountSoccer } from './soccer.js';
import { mountBasket } from './basket.js';
window.ChoiSports = Object.assign(window.ChoiSports || {}, { soccer: mountSoccer, basket: mountBasket });
