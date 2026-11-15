const fs=require('fs');
let h=fs.readFileSync('src/shell/Chrome.tsx','utf8');
h=h.replace("instrument. Every number on it came out of our\n        own Qiskit runs.","instrument. Every number on it traces back to our own\n        Qiskit work, and each one says on screen when it is a model rather than a run.");
h=h.replace("A working bench for the Bernstein–Vazirani benchmark: nine\n        instruments, ten presenters, one query. Every number on it came out of our\n        own Qiskit runs.",
            "A working bench for the Bernstein–Vazirani benchmark: nine\n        instruments, ten presenters, one query. Every number on it traces back to our\n        own Qiskit work, and each one says on screen when it is a model rather than a run.");
fs.writeFileSync('src/shell/Chrome.tsx',h);
console.log(h.includes('traces back')?'ok':'FAIL');
