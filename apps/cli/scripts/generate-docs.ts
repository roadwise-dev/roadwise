import { generateCommandReference } from "../src/documentation";

const destination = new URL(
	"../../web/content/docs/cli/reference.mdx",
	import.meta.url,
);
const markdown = await generateCommandReference();
if (
	!(await Bun.file(destination).exists()) ||
	(await Bun.file(destination).text()) !== markdown
) {
	await Bun.write(destination, markdown);
}
console.log("CLI command reference generated.");
