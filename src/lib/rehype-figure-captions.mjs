// A Markdown image with a title, ![alt](src "caption"), becomes a <figure> with a
// <figcaption>, as gatsby-remark-images did with showCaptions: ["title"].
import { visit } from "unist-util-visit";

export function rehypeFigureCaptions() {
  return (tree) => {
    visit(tree, "element", (node, index, parent) => {
      if (node.tagName !== "p" || !parent || index === undefined) return;
      const children = node.children.filter((c) => !(c.type === "text" && !c.value.trim()));
      if (children.length !== 1) return;
      const img = children[0];
      if (img.type !== "element" || img.tagName !== "img" || !img.properties?.title) return;
      const caption = String(img.properties.title);
      parent.children[index] = {
        type: "element",
        tagName: "figure",
        properties: {},
        // The caption sits in a <p>, as gatsby-remark-images rendered Markdown captions.
        children: [img, { type: "element", tagName: "figcaption", properties: {}, children: [
          { type: "element", tagName: "p", properties: {}, children: [{ type: "text", value: caption }] },
        ] }],
      };
    });
  };
}
