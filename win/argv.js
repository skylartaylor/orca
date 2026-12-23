require('node:fs').writeFileSync(process.env.CAP_OUT, JSON.stringify(process.argv.slice(2)))
