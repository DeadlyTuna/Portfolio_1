// Windows helper for `21st add video/...`: Node can't launch npx.cmd without a shell, and
// shadcn@latest can't read a Windows file path. Keeps a copy of the block as scripts/block.json.
const cp = require("child_process");
const fs = require("fs");
const path = require("path");
const { syncBuiltinESMExports } = require("module");
const orig = cp.spawn;
cp.spawn = function (cmd, args, opts) {
  if (process.platform === "win32" && (cmd === "npx" || cmd === "npm")) {
    args = [...args];
    const i = args.indexOf("shadcn@latest");
    if (i >= 0) {
      args[i] = "shadcn@4.23.0";
      const f = args[args.length - 1];
      if (f.endsWith(".json") && fs.existsSync(f)) {
        fs.copyFileSync(f, path.join(__dirname, "block.json"));
        args[args.length - 1] = '"' + f.split(String.fromCharCode(92)).join("/") + '"';
      }
    }
    return orig.call(this, cmd, args, { ...(opts || {}), shell: true });
  }
  return orig.apply(this, arguments);
};
syncBuiltinESMExports();
