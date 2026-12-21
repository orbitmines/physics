// A .ray file is read as its text (the theories the editor starts from), as esbuild's `text` loader reads it.
module.exports = function (source) { return 'export default ' + JSON.stringify(source) }
