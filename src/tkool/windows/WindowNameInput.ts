// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Input } from "../core/Input";
import { Rectangle } from "../core/Rectangle";
import { $gameSystem } from "../managers/globals";
import { SoundManager } from "../managers/SoundManager";
import { Window_Selectable } from "./WindowSelectable";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_NameInput extends Window_Selectable {
	static JAPAN1: any;

	static JAPAN2: any;

	static JAPAN3: any;

	static RUSSIA: any;

	static LATIN1: any;

	static LATIN2: any;

	[key: string]: any;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_Selectable.prototype.initialize.call(this, rect);
		this._editWindow = null;
		this._page = 0;
		this._index = 0;
	}

	setEditWindow(editWindow?: any, ..._args: any[]): any {
		this._editWindow = editWindow;
		this.refresh();
		this.updateCursor();
		this.activate();
	}

	table(..._args: any[]): any {
		if ($gameSystem.isJapanese()) {
			return [Window_NameInput.JAPAN1, Window_NameInput.JAPAN2, Window_NameInput.JAPAN3];
		} else if ($gameSystem.isRussian()) {
			return [Window_NameInput.RUSSIA];
		} else {
			return [Window_NameInput.LATIN1, Window_NameInput.LATIN2];
		}
	}

	maxCols(..._args: any[]): any {
		return 10;
	}

	maxItems(..._args: any[]): any {
		return 90;
	}

	itemWidth(..._args: any[]): any {
		return Math.floor((this.innerWidth - this.groupSpacing()) / 10);
	}

	groupSpacing(..._args: any[]): any {
		return 24;
	}

	character(..._args: any[]): any {
		return this._index < 88 ? this.table()[this._page][this._index] : "";
	}

	isPageChange(..._args: any[]): any {
		return this._index === 88;
	}

	isOk(..._args: any[]): any {
		return this._index === 89;
	}

	itemRect(index?: any, ..._args: any[]): any {
		const itemWidth: any = this.itemWidth();
		const itemHeight: any = this.itemHeight();
		const colSpacing: any = this.colSpacing();
		const rowSpacing: any = this.rowSpacing();
		const groupSpacing: any = this.groupSpacing();
		const col: any = index % 10;
		const group: any = Math.floor(col / 5);
		const x: any = col * itemWidth + group * groupSpacing + colSpacing / 2;
		const y: any = Math.floor(index / 10) * itemHeight + rowSpacing / 2;
		const width: any = itemWidth - colSpacing;
		const height: any = itemHeight - rowSpacing;
		return new Rectangle(x, y, width, height);
	}

	drawItem(index?: any, ..._args: any[]): any {
		const table: any = this.table();
		const character: any = table[this._page][index];
		const rect: any = this.itemLineRect(index);
		this.drawText(character, rect.x, rect.y, rect.width, "center");
	}

	updateCursor(..._args: any[]): any {
		const rect: any = this.itemRect(this._index);
		this.setCursorRect(rect.x, rect.y, rect.width, rect.height);
	}

	isCursorMovable(..._args: any[]): any {
		return this.active;
	}

	cursorDown(wrap?: any, ..._args: any[]): any {
		if (this._index < 80 || wrap) {
			this._index = (this._index + 10) % 90;
		}
	}

	cursorUp(wrap?: any, ..._args: any[]): any {
		if (this._index >= 10 || wrap) {
			this._index = (this._index + 80) % 90;
		}
	}

	cursorRight(wrap?: any, ..._args: any[]): any {
		if (this._index % 10 < 9) {
			this._index++;
		} else if (wrap) {
			this._index -= 9;
		}
	}

	cursorLeft(wrap?: any, ..._args: any[]): any {
		if (this._index % 10 > 0) {
			this._index--;
		} else if (wrap) {
			this._index += 9;
		}
	}

	cursorPagedown(..._args: any[]): any {
		this._page = (this._page + 1) % this.table().length;
		this.refresh();
	}

	cursorPageup(..._args: any[]): any {
		this._page = (this._page + this.table().length - 1) % this.table().length;
		this.refresh();
	}

	processCursorMove(..._args: any[]): any {
		const lastPage: any = this._page;
		Window_Selectable.prototype.processCursorMove.call(this);
		this.updateCursor();
		if (this._page !== lastPage) {
			this.playCursorSound();
		}
	}

	processHandling(..._args: any[]): any {
		if (this.isOpen() && this.active) {
			if (Input.isTriggered("shift")) {
				this.processJump();
			}
			if (Input.isRepeated("cancel")) {
				this.processBack();
			}
			if (Input.isRepeated("ok")) {
				this.processOk();
			}
		}
	}

	isCancelEnabled(..._args: any[]): any {
		return true;
	}

	processCancel(..._args: any[]): any {
		this.processBack();
	}

	processJump(..._args: any[]): any {
		if (this._index !== 89) {
			this._index = 89;
			this.playCursorSound();
		}
	}

	processBack(..._args: any[]): any {
		if (this._editWindow.back()) {
			SoundManager.playCancel();
		}
	}

	processOk(..._args: any[]): any {
		if (this.character()) {
			this.onNameAdd();
		} else if (this.isPageChange()) {
			this.playOkSound();
			this.cursorPagedown();
		} else if (this.isOk()) {
			this.onNameOk();
		}
	}

	onNameAdd(..._args: any[]): any {
		if (this._editWindow.add(this.character())) {
			this.playOkSound();
		} else {
			this.playBuzzerSound();
		}
	}

	onNameOk(..._args: any[]): any {
		if (this._editWindow.name() === "") {
			if (this._editWindow.restoreDefault()) {
				this.playOkSound();
			} else {
				this.playBuzzerSound();
			}
		} else {
			this.playOkSound();
			this.callOkHandler();
		}
	}
}

Window_NameInput.LATIN1 = [
	"A",
	"B",
	"C",
	"D",
	"E",
	"a",
	"b",
	"c",
	"d",
	"e",
	"F",
	"G",
	"H",
	"I",
	"J",
	"f",
	"g",
	"h",
	"i",
	"j",
	"K",
	"L",
	"M",
	"N",
	"O",
	"k",
	"l",
	"m",
	"n",
	"o",
	"P",
	"Q",
	"R",
	"S",
	"T",
	"p",
	"q",
	"r",
	"s",
	"t",
	"U",
	"V",
	"W",
	"X",
	"Y",
	"u",
	"v",
	"w",
	"x",
	"y",
	"Z",
	"[",
	"]",
	"^",
	"_",
	"z",
	"{",
	"}",
	"|",
	"~",
	"0",
	"1",
	"2",
	"3",
	"4",
	"!",
	"#",
	"$",
	"%",
	"&",
	"5",
	"6",
	"7",
	"8",
	"9",
	"(",
	")",
	"*",
	"+",
	"-",
	"/",
	"=",
	"@",
	"<",
	">",
	":",
	";",
	" ",
	"Page",
	"OK"
];

Window_NameInput.LATIN2 = [
	"Á",
	"É",
	"Í",
	"Ó",
	"Ú",
	"á",
	"é",
	"í",
	"ó",
	"ú",
	"À",
	"È",
	"Ì",
	"Ò",
	"Ù",
	"à",
	"è",
	"ì",
	"ò",
	"ù",
	"Â",
	"Ê",
	"Î",
	"Ô",
	"Û",
	"â",
	"ê",
	"î",
	"ô",
	"û",
	"Ä",
	"Ë",
	"Ï",
	"Ö",
	"Ü",
	"ä",
	"ë",
	"ï",
	"ö",
	"ü",
	"Ā",
	"Ē",
	"Ī",
	"Ō",
	"Ū",
	"ā",
	"ē",
	"ī",
	"ō",
	"ū",
	"Ã",
	"Å",
	"Æ",
	"Ç",
	"Ð",
	"ã",
	"å",
	"æ",
	"ç",
	"ð",
	"Ñ",
	"Õ",
	"Ø",
	"Š",
	"Ŵ",
	"ñ",
	"õ",
	"ø",
	"š",
	"ŵ",
	"Ý",
	"Ŷ",
	"Ÿ",
	"Ž",
	"Þ",
	"ý",
	"ÿ",
	"ŷ",
	"ž",
	"þ",
	"Ĳ",
	"Œ",
	"ĳ",
	"œ",
	"ß",
	"«",
	"»",
	" ",
	"Page",
	"OK"
];

Window_NameInput.RUSSIA = [
	"А",
	"Б",
	"В",
	"Г",
	"Д",
	"а",
	"б",
	"в",
	"г",
	"д",
	"Е",
	"Ё",
	"Ж",
	"З",
	"И",
	"е",
	"ё",
	"ж",
	"з",
	"и",
	"Й",
	"К",
	"Л",
	"М",
	"Н",
	"й",
	"к",
	"л",
	"м",
	"н",
	"О",
	"П",
	"Р",
	"С",
	"Т",
	"о",
	"п",
	"р",
	"с",
	"т",
	"У",
	"Ф",
	"Х",
	"Ц",
	"Ч",
	"у",
	"ф",
	"х",
	"ц",
	"ч",
	"Ш",
	"Щ",
	"Ъ",
	"Ы",
	"Ь",
	"ш",
	"щ",
	"ъ",
	"ы",
	"ь",
	"Э",
	"Ю",
	"Я",
	"^",
	"_",
	"э",
	"ю",
	"я",
	"%",
	"&",
	"0",
	"1",
	"2",
	"3",
	"4",
	"(",
	")",
	"*",
	"+",
	"-",
	"5",
	"6",
	"7",
	"8",
	"9",
	":",
	";",
	" ",
	"",
	"OK"
];

Window_NameInput.JAPAN1 = [
	"あ",
	"い",
	"う",
	"え",
	"お",
	"が",
	"ぎ",
	"ぐ",
	"げ",
	"ご",
	"か",
	"き",
	"く",
	"け",
	"こ",
	"ざ",
	"じ",
	"ず",
	"ぜ",
	"ぞ",
	"さ",
	"し",
	"す",
	"せ",
	"そ",
	"だ",
	"ぢ",
	"づ",
	"で",
	"ど",
	"た",
	"ち",
	"つ",
	"て",
	"と",
	"ば",
	"び",
	"ぶ",
	"べ",
	"ぼ",
	"な",
	"に",
	"ぬ",
	"ね",
	"の",
	"ぱ",
	"ぴ",
	"ぷ",
	"ぺ",
	"ぽ",
	"は",
	"ひ",
	"ふ",
	"へ",
	"ほ",
	"ぁ",
	"ぃ",
	"ぅ",
	"ぇ",
	"ぉ",
	"ま",
	"み",
	"む",
	"め",
	"も",
	"っ",
	"ゃ",
	"ゅ",
	"ょ",
	"ゎ",
	"や",
	"ゆ",
	"よ",
	"わ",
	"ん",
	"ー",
	"～",
	"・",
	"＝",
	"☆",
	"ら",
	"り",
	"る",
	"れ",
	"ろ",
	"ゔ",
	"を",
	"　",
	"カナ",
	"決定"
];

Window_NameInput.JAPAN2 = [
	"ア",
	"イ",
	"ウ",
	"エ",
	"オ",
	"ガ",
	"ギ",
	"グ",
	"ゲ",
	"ゴ",
	"カ",
	"キ",
	"ク",
	"ケ",
	"コ",
	"ザ",
	"ジ",
	"ズ",
	"ゼ",
	"ゾ",
	"サ",
	"シ",
	"ス",
	"セ",
	"ソ",
	"ダ",
	"ヂ",
	"ヅ",
	"デ",
	"ド",
	"タ",
	"チ",
	"ツ",
	"テ",
	"ト",
	"バ",
	"ビ",
	"ブ",
	"ベ",
	"ボ",
	"ナ",
	"ニ",
	"ヌ",
	"ネ",
	"ノ",
	"パ",
	"ピ",
	"プ",
	"ペ",
	"ポ",
	"ハ",
	"ヒ",
	"フ",
	"ヘ",
	"ホ",
	"ァ",
	"ィ",
	"ゥ",
	"ェ",
	"ォ",
	"マ",
	"ミ",
	"ム",
	"メ",
	"モ",
	"ッ",
	"ャ",
	"ュ",
	"ョ",
	"ヮ",
	"ヤ",
	"ユ",
	"ヨ",
	"ワ",
	"ン",
	"ー",
	"～",
	"・",
	"＝",
	"☆",
	"ラ",
	"リ",
	"ル",
	"レ",
	"ロ",
	"ヴ",
	"ヲ",
	"　",
	"英数",
	"決定"
];

Window_NameInput.JAPAN3 = [
	"Ａ",
	"Ｂ",
	"Ｃ",
	"Ｄ",
	"Ｅ",
	"ａ",
	"ｂ",
	"ｃ",
	"ｄ",
	"ｅ",
	"Ｆ",
	"Ｇ",
	"Ｈ",
	"Ｉ",
	"Ｊ",
	"ｆ",
	"ｇ",
	"ｈ",
	"ｉ",
	"ｊ",
	"Ｋ",
	"Ｌ",
	"Ｍ",
	"Ｎ",
	"Ｏ",
	"ｋ",
	"ｌ",
	"ｍ",
	"ｎ",
	"ｏ",
	"Ｐ",
	"Ｑ",
	"Ｒ",
	"Ｓ",
	"Ｔ",
	"ｐ",
	"ｑ",
	"ｒ",
	"ｓ",
	"ｔ",
	"Ｕ",
	"Ｖ",
	"Ｗ",
	"Ｘ",
	"Ｙ",
	"ｕ",
	"ｖ",
	"ｗ",
	"ｘ",
	"ｙ",
	"Ｚ",
	"［",
	"］",
	"＾",
	"＿",
	"ｚ",
	"｛",
	"｝",
	"｜",
	"～",
	"０",
	"１",
	"２",
	"３",
	"４",
	"！",
	"＃",
	"＄",
	"％",
	"＆",
	"５",
	"６",
	"７",
	"８",
	"９",
	"（",
	"）",
	"＊",
	"＋",
	"－",
	"／",
	"＝",
	"＠",
	"＜",
	"＞",
	"：",
	"；",
	"　",
	"かな",
	"決定"
];
