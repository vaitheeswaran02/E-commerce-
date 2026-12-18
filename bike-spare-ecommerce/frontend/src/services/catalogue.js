export function catalogueTree(products, brands) {
  const tree = new Map();
  function add(name, categories) {
    if (!tree.has(name)) tree.set(name, new Set());
    for (const category of categories) tree.get(name).add(category);
  }
  for (const item of brands) add(item.name, item.categories);
  for (const item of products) add(item.brand, [item.category]);
  return tree;
}
