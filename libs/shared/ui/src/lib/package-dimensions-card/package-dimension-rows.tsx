'use client';

import React from 'react';

export type PackageDimensionsShape = {
  packageType?: string;
  length?: number;
  width?: number;
  height?: number;
  diameter?: number;
  weight?: number;
  measurementUnit?: string;
  dimensionUnit?: string;
  unit?: string;
  weightUnit?: string;
  boxCount?: number;
  boxDimensions?: { dimensionUnit?: string | null; length?: number | null; width?: number | null; height?: number | null; weightUnit?: string | null; weightPerBox?: number | null; numberOfBoxes?: number | null } | null;
  bagDimensions?: { weightUnit?: string | null; weightPerBag?: number | null; numberOfBags?: number | null } | null;
  barrelDimensions?: { diameter?: number | null; dimensionUnit?: string | null; height?: number | null; weightUnit?: string | null; weightPerBarrel?: number | null; numberOfBarrels?: number | null } | null;
  containerDimensions?: { dimensionUnit?: string | null; length?: number | null; width?: number | null; height?: number | null; weightUnit?: string | null; weightPerContainer?: number | null; numberOfContainers?: number | null } | null;
};

export function PackageDimensionRows({
  pkg,
  stylesMap,
}: {
  pkg: PackageDimensionsShape;
  stylesMap: Record<string, string>;
}) {
  const pkgType = pkg?.packageType;

  // Read from the type-specific nested dimension object first, fall back to flat fields
  const dimUnit =
    (pkgType === 'Container' ? pkg?.containerDimensions?.dimensionUnit :
     pkgType === 'Barrel'    ? pkg?.barrelDimensions?.dimensionUnit :
     pkgType === 'Box'       ? pkg?.boxDimensions?.dimensionUnit :
     undefined) ||
    pkg?.dimensionUnit || pkg?.measurementUnit || '';

  const wtUnit =
    (pkgType === 'Container' ? pkg?.containerDimensions?.weightUnit :
     pkgType === 'Bag'       ? pkg?.bagDimensions?.weightUnit :
     pkgType === 'Barrel'    ? pkg?.barrelDimensions?.weightUnit :
     pkg?.boxDimensions?.weightUnit) ||
    pkg?.weightUnit || pkg?.unit || '';

  const resolvedLength =
    pkgType === 'Container' ? (pkg?.containerDimensions?.length ?? pkg?.length) :
    pkgType === 'Box'       ? (pkg?.boxDimensions?.length ?? pkg?.length) :
    undefined;

  const resolvedWidth =
    pkgType === 'Container' ? (pkg?.containerDimensions?.width ?? pkg?.width) :
    pkgType === 'Box'       ? (pkg?.boxDimensions?.width ?? pkg?.width) :
    undefined;

  const resolvedHeight =
    pkgType === 'Container' ? (pkg?.containerDimensions?.height ?? pkg?.height) :
    pkgType === 'Barrel'    ? (pkg?.barrelDimensions?.height ?? pkg?.height) :
    pkgType === 'Box'       ? (pkg?.boxDimensions?.height ?? pkg?.height) :
    undefined;

  const resolvedDiameter =
    pkg?.barrelDimensions?.diameter ?? pkg?.diameter;

  const resolvedWeight =
    pkgType === 'Container' ? (pkg?.containerDimensions?.weightPerContainer ?? pkg?.weight) :
    pkgType === 'Bag'       ? (pkg?.bagDimensions?.weightPerBag ?? pkg?.weight) :
    pkgType === 'Barrel'    ? (pkg?.barrelDimensions?.weightPerBarrel ?? pkg?.weight) :
    (pkg?.boxDimensions?.weightPerBox ?? pkg?.weight);

  const weightLabel =
    pkgType === 'Bag' ? 'Weight (Per Bag)' :
    pkgType === 'Barrel' ? 'Weight (Per Barrel)' :
    pkgType === 'Container' ? 'Weight (Per Container)' :
    'Weight (Per Box)';

  const countLabel =
    pkgType === 'Bag' ? 'No. of Bags' :
    pkgType === 'Barrel' ? 'No. of Barrels' :
    pkgType === 'Container' ? 'No. of Containers' :
    'No. of Boxes';

  const count =
    pkgType === 'Bag' ? (pkg?.bagDimensions?.numberOfBags ?? pkg?.boxCount) :
    pkgType === 'Barrel' ? (pkg?.barrelDimensions?.numberOfBarrels ?? pkg?.boxCount) :
    pkgType === 'Container' ? (pkg?.containerDimensions?.numberOfContainers ?? pkg?.boxCount) :
    (pkg?.boxDimensions?.numberOfBoxes ?? pkg?.boxCount);

  return (
    <>
      {pkgType === 'Barrel' ? (
        <>
          <div className={stylesMap['detailItem']}>
            <span className={stylesMap['detailLabel']}>Diameter</span>
            <span className={stylesMap['detailValue']}>
              {resolvedDiameter ?? 'N/A'}{dimUnit ? ` ${dimUnit}` : ''}
            </span>
          </div>
          <div className={stylesMap['detailItem']}>
            <span className={stylesMap['detailLabel']}>Height</span>
            <span className={stylesMap['detailValue']}>
              {resolvedHeight ?? 'N/A'}{dimUnit ? ` ${dimUnit}` : ''}
            </span>
          </div>
        </>
      ) : pkgType !== 'Bag' ? (
        <>
          <div className={stylesMap['detailItem']}>
            <span className={stylesMap['detailLabel']}>Length</span>
            <span className={stylesMap['detailValue']}>
              {resolvedLength ?? 'N/A'}{dimUnit ? ` ${dimUnit}` : ''}
            </span>
          </div>
          <div className={stylesMap['detailItem']}>
            <span className={stylesMap['detailLabel']}>Width</span>
            <span className={stylesMap['detailValue']}>
              {resolvedWidth ?? 'N/A'}{dimUnit ? ` ${dimUnit}` : ''}
            </span>
          </div>
          <div className={stylesMap['detailItem']}>
            <span className={stylesMap['detailLabel']}>Height</span>
            <span className={stylesMap['detailValue']}>
              {resolvedHeight ?? 'N/A'}{dimUnit ? ` ${dimUnit}` : ''}
            </span>
          </div>
        </>
      ) : null}
      <div className={stylesMap['detailItem']}>
        <span className={stylesMap['detailLabel']}>{weightLabel}</span>
        <span className={stylesMap['detailValue']}>
          {resolvedWeight ?? 'N/A'}{wtUnit ? ` ${wtUnit}` : ''}
        </span>
      </div>
      <div className={stylesMap['detailItem']}>
        <span className={stylesMap['detailLabel']}>{countLabel}</span>
        <span className={stylesMap['detailValue']}>{count ?? 'N/A'}</span>
      </div>
    </>
  );
}
