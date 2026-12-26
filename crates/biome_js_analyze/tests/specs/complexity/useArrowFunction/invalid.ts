const f1 = async function<T> (x: T): Promise<T> {
    return x;
}

const f2 = async function<T> (x: T): Promise<object> {
    return {};
}

const f3 = /*a*/ async /*b*/ function /*c*/ <T> /*d*/ (x: T /*e*/)/*f*/: Promise<T>/*g*/ {
    return x;
} /* end */

const f4 = async function<T> (x: T): Promise<T> {
    return x;
} // Trailing comment

const f5 = async function<T> (x: T): Promise<T> {
    return x; // Comment
}

const f6 = function() {
    function inner () {
        return this;
    }
    return 0;
}

function f7() {
    const self = this;
    return function() {
        if (self instanceof Number) {
            return self;
        } else {
            return null;
        }
    };
}

const f10 = function(x) {
    return 0, 1;
}

const as = function () {} as () => void;
const satisfies = function () {} satisfies () => void;
const unary = +function () {};
const conditionalTest = function () {} ? true : false;
class ExtendsClause extends function() {} {};
const non_null_assertion = function () {}!;
const call = function () {}();
const staticMember = function(a) {}.bind(null, 0);
const computedMember = function(a) {}["bind"](null, 0);
const logical = false || function () {};
const binary = false + function () {};

const withDirective = function () {
	"use server";
	return 0;
}

// https://github.com/biomejs/biome/issues/4967
const needsParentheses1 = function () {
	return { foo: "bar" }["foo"];
}

const needsParentheses2 = function () {
	return { foo: "bar" }.foo;
}

// https://github.com/biomejs/biome/issues/13129
for (let has = function (k) { return k in cache; }, i = 0; i < 1; i++) {}

for (has = function (k) { return !(k in cache); }; ;) {}

for (let has = function (k) { return function () { return k in cache; }; }; ;) {}

for (let i = 0; i < 1; i = function (k) { return k in cache; }) {}

const classMethodBodyThis = function () {
    return class {
        method() {
            return this;
        }
    };
}

const classGetterBodyThis = function () {
    return class {
        get value() {
            return this;
        }
    };
}

const classSetterBodyThis = function () {
    return class {
        set value(next) {
            this.current = next;
        }
    };
}

const constructorBodyThis = function () {
    return class {
        constructor() {
            this.value = 1;
        }
    };
}

const staticBlockThis = function () {
    return class {
        static {
            this.value = 1;
        }
    };
}

const nestedClassInMethodComputedKey = function () {
    return class {
        method() {
            return class {
                [this.methodName]() {}
            };
        }
    };
}

const methodParameterDefaultThis = function () {
    return class {
        method(value = this) {
            return value;
        }
    };
}

const constructorParameterDefaultThis = function () {
    return class {
        constructor(value = this) {}
    };
}

const methodDestructuredDefaultThis = function () {
    return class {
        method({ x = this }) {
            return x;
        }
    };
}

const methodArrayDefaultThis = function () {
    return class {
        method([x = this]) {
            return x;
        }
    };
}

const methodComputedParamKeyThis = function () {
    return class {
        method({ [this.key]: x }) {
            return x;
        }
    };
}

const setterDestructuredDefaultThis = function () {
    return class {
        set value({ x = this }) {}
    };
}

const computedKeyNestedFunctionThis = function () {
    return class {
        [(function () {
            return this.methodName;
        })()]() {}
    };
}

const objectMethodBodyThis = function () {
    return {
        method() {
            return this;
        },
    };
}

const classFieldInitializerThis = function () {
    return class {
        x = this;
    };
}

const staticClassFieldInitializerThis = function () {
    return class {
        static x = this;
    };
}

const autoAccessorInitializerThis = function () {
    return class {
        accessor x = this;
    };
}

const declareClassFieldInitializerThis = function () {
    return class {
        declare readonly x = this;
    };
}
