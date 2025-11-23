import React, { cloneElement, isValidElement } from 'react';

const autoKeysMap = new WeakMap();
let autoKeysCounter = 0;

export const autoKeys = (array, renderFn, options = {}) => {
  const {
    keyExtractor = null,
    keyStrategy = 'auto',
    debug = false
  } = options;

  if (!Array.isArray(array)) {
    if (debug) {
      console.warn('[autoKeys] Input is not an array:', array);
    }
    return [];
  }

  return array.map((item, index, arr) => {
    const key = keyExtractor
      ? keyExtractor(item, index)
      : generateKey(item, index, keyStrategy);

    if (debug) {
      console.log(`[autoKeys] Item ${index} key: ${key}`);
    }

    const rendered = renderFn(item, index, arr);

    if (!isValidElement(rendered)) {
      return <React.Fragment key={key}>{rendered}</React.Fragment>;
    }

    if (rendered.key && !rendered.key.startsWith('.')) {
      return rendered;
    }

    return cloneElement(rendered, { key });
  });
};

const generateKey = (item, index, strategy) => {
  if (item == null) {
    return `null_${index}`;
  }

  if (typeof item !== 'object') {
    return `${typeof item}_${String(item)}_${index}`;
  }

  switch (strategy) {
    case 'property':
      return extractIdProperty(item) || `index_${index}`;

    case 'reference':
      return getObjectRef(item);

    case 'content':
      return hashObject(item, index);

    case 'auto':
    default:
      const propKey = extractIdProperty(item);
      if (propKey) return propKey;
      return getObjectRef(item);
  }
};

const extractIdProperty = (item) => {
  if (item.id !== undefined) return `id_${item.id}`;
  if (item.key !== undefined) return `key_${item.key}`;
  if (item.uuid !== undefined) return `uuid_${item.uuid}`;
  if (item._id !== undefined) return `_id_${item._id}`;
  return null;
};

const getObjectRef = (item) => {
  if (!autoKeysMap.has(item)) {
    autoKeysMap.set(item, `ref_${++autoKeysCounter}`);
  }
  return autoKeysMap.get(item);
};

const hashDJB2 = (str) => {
  let hash = 5381;
  const len = str.length;
  for (let i = 0; i < len; i++) {
    hash = ((hash << 5) + hash) ^ str.charCodeAt(i);
  }
  return hash >>> 0;
};

const hashObject = (item, index) => {
  try {
    const str = JSON.stringify(item);
    return `hash_${hashDJB2(str)}`;
  } catch {
    return `fallback_${index}`;
  }
};

export const KeyedFragment = ({ items, renderItem, keyExtractor }) => {
  return (
    <>
      {autoKeys(items, renderItem, { keyExtractor })}
    </>
  );
};

export const resetAutoKeysCounter = () => {
  autoKeysCounter = 0;
};

export default autoKeys;
