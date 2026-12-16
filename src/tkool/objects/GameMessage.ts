// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Utils } from "../core/Utils";
import { set$gameMessageFactory } from "../managers/globals";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_Message {
	[key: string]: any;

	_texts: string[];

	_choices: any[];

	_faceName: string;

	_faceIndex: number;

	_background: number;

	_positionType: number;

	_choiceDefaultType: number;

	_choiceCancelType: number;

	_choiceBackground: number;

	_choicePositionType: number;

	_numInputVariableId: number;

	_numInputMaxDigits: number;

	_itemChoiceVariableId: number;

	_itemChoiceItypeId: number;

	_scrollMode: boolean;

	_scrollSpeed: number;

	_scrollNoFast: boolean;

	_choiceCallback: (n: number) => void;

	constructor(..._args: any[]) {
		this.initialize();
	}

	initialize(..._args: any[]): any {
		this.clear();
	}

	clear(..._args: any[]): any {
		this._texts = [];
		this._choices = [];
		this._speakerName = "";
		this._faceName = "";
		this._faceIndex = 0;
		this._background = 0;
		this._positionType = 2;
		this._choiceDefaultType = 0;
		this._choiceCancelType = 0;
		this._choiceBackground = 0;
		this._choicePositionType = 2;
		this._numInputVariableId = 0;
		this._numInputMaxDigits = 0;
		this._itemChoiceVariableId = 0;
		this._itemChoiceItypeId = 0;
		this._scrollMode = false;
		this._scrollSpeed = 2;
		this._scrollNoFast = false;
		this._choiceCallback = null;
	}

	choices(..._args: any[]): any {
		return this._choices;
	}

	speakerName(..._args: any[]): any {
		return this._speakerName;
	}

	faceName(..._args: any[]): any {
		return this._faceName;
	}

	faceIndex(..._args: any[]): any {
		return this._faceIndex;
	}

	background(..._args: any[]): any {
		return this._background;
	}

	positionType(..._args: any[]): any {
		return this._positionType;
	}

	choiceDefaultType(..._args: any[]): any {
		return this._choiceDefaultType;
	}

	choiceCancelType(..._args: any[]): any {
		return this._choiceCancelType;
	}

	choiceBackground(..._args: any[]): any {
		return this._choiceBackground;
	}

	choicePositionType(..._args: any[]): any {
		return this._choicePositionType;
	}

	numInputVariableId(..._args: any[]): any {
		return this._numInputVariableId;
	}

	numInputMaxDigits(..._args: any[]): any {
		return this._numInputMaxDigits;
	}

	itemChoiceVariableId(..._args: any[]): any {
		return this._itemChoiceVariableId;
	}

	itemChoiceItypeId(..._args: any[]): any {
		return this._itemChoiceItypeId;
	}

	scrollMode(..._args: any[]): any {
		return this._scrollMode;
	}

	scrollSpeed(..._args: any[]): any {
		return this._scrollSpeed;
	}

	scrollNoFast(..._args: any[]): any {
		return this._scrollNoFast;
	}

	add(text?: any, ..._args: any[]): any {
		this._texts.push(text);
	}

	setSpeakerName(speakerName?: any, ..._args: any[]): any {
		this._speakerName = speakerName ? speakerName : "";
	}

	setFaceImage(faceName?: any, faceIndex?: any, ..._args: any[]): any {
		this._faceName = faceName;
		this._faceIndex = faceIndex;
	}

	setBackground(background?: any, ..._args: any[]): any {
		this._background = background;
	}

	setPositionType(positionType?: any, ..._args: any[]): any {
		this._positionType = positionType;
	}

	setChoices(choices?: any, defaultType?: any, cancelType?: any, ..._args: any[]): any {
		this._choices = choices;
		this._choiceDefaultType = defaultType;
		this._choiceCancelType = cancelType;
	}

	setChoiceBackground(background?: any, ..._args: any[]): any {
		this._choiceBackground = background;
	}

	setChoicePositionType(positionType?: any, ..._args: any[]): any {
		this._choicePositionType = positionType;
	}

	setNumberInput(variableId?: any, maxDigits?: any, ..._args: any[]): any {
		this._numInputVariableId = variableId;
		this._numInputMaxDigits = maxDigits;
	}

	setItemChoice(variableId?: any, itemType?: any, ..._args: any[]): any {
		this._itemChoiceVariableId = variableId;
		this._itemChoiceItypeId = itemType;
	}

	setScroll(speed?: any, noFast?: any, ..._args: any[]): any {
		this._scrollMode = true;
		this._scrollSpeed = speed;
		this._scrollNoFast = noFast;
	}

	setChoiceCallback(callback?: any, ..._args: any[]): any {
		this._choiceCallback = callback;
	}

	onChoice(n?: any, ..._args: any[]): any {
		if (this._choiceCallback) {
			this._choiceCallback(n);
			this._choiceCallback = null;
		}
	}

	hasText(..._args: any[]): any {
		return this._texts.length > 0;
	}

	isChoice(..._args: any[]): any {
		return this._choices.length > 0;
	}

	isNumberInput(..._args: any[]): any {
		return this._numInputVariableId > 0;
	}

	isItemChoice(..._args: any[]): any {
		return this._itemChoiceVariableId > 0;
	}

	isBusy(..._args: any[]): any {
		return this.hasText() || this.isChoice() || this.isNumberInput() || this.isItemChoice();
	}

	newPage(..._args: any[]): any {
		if (this._texts.length > 0) {
			this._texts[this._texts.length - 1] += "\f";
		}
	}

	allText(..._args: any[]): any {
		return this._texts.join("\n");
	}

	isRTL(..._args: any[]): any {
		return Utils.containsArabic(this.allText());
	}
}

set$gameMessageFactory(() => {
	return new Game_Message();
});
