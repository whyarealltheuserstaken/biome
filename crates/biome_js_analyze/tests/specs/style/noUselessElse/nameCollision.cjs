// Sloppy-mode block functions are hoisted out of the else block scope.

function sloppyHoistedFunction(a) {
    if (a) {
        return typeof g;
    } else {
        function g() {
            return 2;
        }
        return typeof g;
    }
}

function sloppyCollidingFunction(a) {
    function g() {
        return 1;
    }
    if (a) {
        return g();
    } else {
        function g() {
            return 2;
        }
        return g();
    }
}

function sloppyUniqueFunction(a) {
    if (a) {
        return 1;
    } else {
        function g() {
            return 2;
        }
        return g();
    }
}

function sloppyUnbracedElseFunction(a) {
    if (a) {
        return typeof g;
    } else function g() {
        return 2;
    }
}

function sloppyLabelledFunction(a) {
    if (a) {
        return typeof g;
    } else {
        label: function g() {
            return 2;
        }
        return typeof g;
    }
}

function sloppyNestedLabelledFunction(a) {
    if (a) {
        return typeof g;
    } else {
        l1: l2: function g() {
            return 2;
        }
        return typeof g;
    }
}
