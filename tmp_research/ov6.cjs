const fs=require('fs');

// PanelRow wide support
let t=fs.readFileSync('src/engine/types.ts','utf8');
t=t.replace(`export interface PanelRow {
  k: string;
  v: string;
  tone?: 'hi' | 'dim' | 'alert';
}`,
`export interface PanelRow {
  k: string;
  v: string;
  tone?: 'hi' | 'dim' | 'alert';
  /** full-width row: used for strings too long for a label/value pair */
  wide?: boolean;
}`);
fs.writeFileSync('src/engine/types.ts',t);

// render wide rows
let c=fs.readFileSync('src/shell/Chrome.tsx','utf8');
c=c.replace(`      {view.panel.rows.map((r) => (
        <div className="row" key={r.k}>
          <span>{r.k}</span>
          <b className={r.tone === 'hi' ? 'hi' : r.tone === 'alert' ? 'alert' : r.tone === 'dim' ? 'dim' : undefined}>{r.v}</b>
        </div>
      ))}`,
`      {view.panel.rows.map((r) =>
        r.wide ? (
          <div className="row wide" key={r.k}>
            <span>{r.k}</span>
            <b className={r.tone === 'hi' ? 'hi' : r.tone === 'alert' ? 'alert' : undefined}>{r.v}</b>
          </div>
        ) : (
          <div className="row" key={r.k}>
            <span>{r.k}</span>
            <b className={r.tone === 'hi' ? 'hi' : r.tone === 'alert' ? 'alert' : r.tone === 'dim' ? 'dim' : undefined}>{r.v}</b>
          </div>
        ),
      )}`);
fs.writeFileSync('src/shell/Chrome.tsx',c);

let s=fs.readFileSync('src/styles.css','utf8');
s=s.replace(`.panel .row b.hi { color: var(--quantum); }`,
`.panel .row.wide { display: block; }
.panel .row.wide span { display: block; margin-bottom: 3px; }
.panel .row.wide b {
  display: block;
  text-align: left;
  white-space: normal;
  word-break: break-all;
  font-size: 11.5px;
  line-height: 1.45;
  letter-spacing: 0.06em;
  text-transform: none;
}
.panel .row b.hi { color: var(--quantum); }`);
fs.writeFileSync('src/styles.css',s);

// ---- StreamCipher: telecom context
let sc=fs.readFileSync('src/stations/StreamCipher.ts','utf8');
sc=sc.replace(`      note:
        'The keystream is a linear function of the state, so the mask is a parity problem and one query solves it. A5/1 adds nonlinear clocking on top, which is why it does not fall in one query \u2014 the linear layer underneath still does.',`,
`      panel: {
        title: this.solved ? 'Intercept \u00b7 decrypted' : 'Intercept \u00b7 ciphertext',
        rows: [
          { k: 'ciphertext', v: '#@!&*91%X?4$K', wide: true },
          {
            k: this.solved ? 'plaintext' : 'plaintext',
            v: this.solved ? 'COMMAND AUTHORIZATION GRANTED' : '\u2591\u2591\u2591\u2591\u2591\u2591\u2591 \u2591\u2591\u2591\u2591\u2591\u2591\u2591\u2591\u2591\u2591\u2591\u2591\u2591 \u2591\u2591\u2591\u2591\u2591\u2591\u2591',
            tone: this.solved ? 'hi' : 'dim',
            wide: true,
          },
          { k: 'mask recovered', v: this.solved ? '1 query' : 'not yet', tone: this.solved ? 'hi' : undefined },
        ],
      },
      note:
        'The keystream is a linear function of the state, so the mask is a parity problem and one query solves it. A5/1 adds nonlinear clocking on top, which is why it does not fall in one query \u2014 the linear layer underneath still does.',`);
fs.writeFileSync('src/stations/StreamCipher.ts',sc);
console.log('ok');
