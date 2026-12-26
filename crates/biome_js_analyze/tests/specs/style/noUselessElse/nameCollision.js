// The safe fix must not hoist an else-block declaration that collides with an outer binding.

function collideConst(a) {
    const v = 1;
    if (a) {
        return v;
    } else {
        const v = 2;
        return v;
    }
}

function collideLet(a) {
    let v = 1;
    if (a) {
        return v;
    } else {
        let v = 2;
        return v;
    }
}

function collideFunction(a) {
    function v() {
        return 1;
    }
    if (a) {
        return v();
    } else {
        function v() {
            return 2;
        }
        return v();
    }
}

function collideClass(a) {
    class V {}
    if (a) {
        return V;
    } else {
        class V {}
        return V;
    }
}

function collideDestructured(a, obj) {
    const v = 1;
    if (a) {
        return v;
    } else {
        const { v } = obj;
        return v;
    }
}

function collideArrayDestructured(a, arr) {
    const v = 1;
    if (a) {
        return v;
    } else {
        const [v] = arr;
        return v;
    }
}

function collideParam(v) {
    if (v) {
        return 1;
    } else {
        const v = 2;
        return v;
    }
}

function collideVar(a) {
    var v = 1;
    if (a) {
        return v;
    } else {
        let v = 2;
        return v;
    }
}

const outer = 1;
function collideOuterReference(a) {
    if (a) {
        return outer;
    } else {
        const outer = 2;
        return outer;
    }
}

function collideCatch(a) {
    try {
        return 0;
    } catch (v) {
        if (a) {
            return v;
        } else {
            const v = 2;
            return v;
        }
    }
}

// Non-colliding else blocks still receive the safe fix.

function uniqueConst(a) {
    if (a) {
        return 1;
    } else {
        const v = 2;
        return v;
    }
}

function uniqueLet(a) {
    const w = 1;
    if (a) {
        return w;
    } else {
        let v = 2;
        return v;
    }
}

function uniqueFunction(a) {
    if (a) {
        return 1;
    } else {
        function v() {
            return 2;
        }
        return v();
    }
}

function uniqueClass(a) {
    if (a) {
        return 1;
    } else {
        class V {}
        return V;
    }
}

function uniqueDestructured(a, obj) {
    if (a) {
        return 1;
    } else {
        const { v } = obj;
        return v;
    }
}

function uniqueVar(a) {
    if (a) {
        return 1;
    } else {
        var v = 2;
        return v;
    }
}

function uniqueVarRedeclaration(a) {
    var v = 1;
    if (a) {
        return v;
    } else {
        var v = 2;
        return v;
    }
}

function nestedBlockKeepsScope(a) {
    const v = 1;
    if (a) {
        return v;
    } else {
        {
            const v = 2;
            return v;
        }
    }
}

function unusedOuterNameStillShadows(a) {
    const v = 1;
    if (a) {
        return 0;
    } else {
        const v = 2;
        return v;
    }
}

function unusedCatchBinding(a) {
    try {
        return 0;
    } catch (v) {
        if (a) {
            return 0;
        } else {
            const v = 2;
            return v;
        }
    }
}

function unusedCatchDestructured(a) {
    try {
        return 0;
    } catch ({ v }) {
        if (a) {
            return 0;
        } else {
            const v = 2;
            return v;
        }
    }
}

function uniqueCatchBinding(a) {
    try {
        return 0;
    } catch (e) {
        if (a) {
            return 0;
        } else {
            const v = 2;
            return v;
        }
    }
}

const outerEscaped = 1;
function collideUnicodeEscape(a) {
    if (a) {
        return \u006futerEscaped;
    } else {
        const outerEscaped = 2;
        return outerEscaped;
    }
}
