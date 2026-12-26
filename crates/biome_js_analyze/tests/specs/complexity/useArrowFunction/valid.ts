/* should not generate diagnostics */
function functionDeclaration() {
    return 0;
}

const usingThis = function() {
    return this;
}

const generatorExpression = function* (this: Number) {
    return 0;
}

const named = function named (this: Number) {
    return 0;
}

const withArguments = function () {
    return arguments[0];
}

const withThisParameter = function(this: Number) {
    return 0;
}

const g = function(a) {
    if (a != null) {
        return () => this;
    }
    return () => {};
}

export class Counter {
    static {
        // do nothings
    }

    constructor() {
        this.count = 0;
    }

    get count() {
        return this.count;
    }

    set count(val) {
        this.count = val;
    }

    increment() {
        this.count++;
    }

    get initial() {
        return 0;
    }

    initial_value() {
        return 0;
    }
}

export const DEFAULT_COUNTER = {
    get count() {
        return this.count;
    },

    set count(val) {
        this.count = val;
    },

    increment() {
        this.count++;
    },

    get initial() {
        return 0;
    },

    initial_value() {
        return 0;
    },
}

export default function() {
    return 0;
}

const usingNewTarget = function () {
    return new.target;
}

class ExtendsClause extends (function() {}) {}

// https://github.com/biomejs/biome/issues/13128
const computedClassMethod = function () {
    return class {
        [this.methodName]() {}
    };
}

const computedClassProperty = function () {
    return class {
        [this.propertyName] = 1;
    };
}

const computedClassGetter = function () {
    return class {
        get [this.getterName]() {
            return 1;
        }
    };
}

const computedClassSetter = function () {
    return class {
        set [this.setterName](value) {}
    };
}

const staticComputedClassMethod = function () {
    return class {
        static [this.methodName]() {}
    };
}

const staticComputedClassProperty = function () {
    return class {
        static [this.propertyName] = 1;
    };
}

const computedObjectMethod = function () {
    return {
        [this.methodName]() {},
    };
}

const computedObjectGetter = function () {
    return {
        get [this.getterName]() {
            return 1;
        },
    };
}

const computedObjectSetter = function () {
    return {
        set [this.setterName](value) {},
    };
}

const computedKeyArguments = function () {
    return class {
        [arguments[0]]() {}
    };
}

const computedKeyNewTarget = function () {
    return class {
        [new.target ? "constructed" : "called"]() {}
    };
}

const computedKeyArrowThis = function () {
    return class {
        [(() => this.methodName)()]() {}
    };
}

const extendsThis = function () {
    return class extends this.Base {};
}

const nestedClassComputedKey = function () {
    return class {
        [class {
            [this.methodName]() {}
        }.name]() {}
    };
}

const methodDecoratorThis = function () {
    return class {
        @dec(this.decorate)
        method() {}
    };
}

const classDecoratorThis = function () {
    @dec(this.decorate)
    class Decorated {}
    return Decorated;
}

const rootParameterDefaultThis = function (value = this) {
    return value;
}

const rootDestructuredDefaultThis = function ({ x = this }) {
    return x;
}

const rootComputedParamKeyThis = function ({ [this.key]: x }) {
    return x;
}

const computedObjectProperty = function () {
    return {
        [this.k]: 1,
    };
}
