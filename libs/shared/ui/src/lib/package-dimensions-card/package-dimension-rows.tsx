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
  boxDimensions?: { dimensionUnit?: string; length?: number; width?: number; height?: number; weightUnit?: string; weightPerBox?: number; numberOfBoxes?: number };
  bagDimensions?: { weightUnit?: string; weightPerBag?: number; numberOfBags?: number };
  barrelDimensions?: { diameter?: number; dimensionUnit?: string; height?: number; weightUnit?: string; weightPerBarrel?: number; numberOfBarrels?: number };
  containerDimensions?: { dimensionUnit?: string; length?: number; width?: number; height?: number; weightUnit?: string; weightPerContainer?: number; numberOfContainers?: number };
};

export function PackageDimensionRows({
  pkg,
  stylesMap,
}: {
  pkg: PackageDimensionsShape;
  stylesMap: Record<string, string>;
}) {
  const pkgType = pkg?.packageType;
  const dimUnit = pkg?.dimensionUnit || pkg?.measurementUnit || '';
  const wtUnit = pkg?.weightUnit || pkg?.unit || '';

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
              {pkg?.barrelDimensions?.diameter ?? pkg?.diameter ?? 'N/A'}{dimUnit ? ` ${dimUnit}` : ''}
            </span>
          </div>
          <div className={stylesMap['detailItem']}>
            <span className={stylesMap['detailLabel']}>Height</span>
            <span className={stylesMap['detailValue']}>
              {pkg?.height || 'N/A'}{dimUnit ? ` ${dimUnit}` : ''}
            </span>
          </div>
        </>
      ) : pkgType !== 'Bag' ? (
        <>
          <div className={stylesMap['detailItem']}>
            <span className={stylesMap['detailLabel']}>Length</span>
            <span className={stylesMap['detailValue']}>
              {pkg?.length || 'N/A'}{dimUnit ? ` ${dimUnit}` : ''}
            </span>
          </div>
          <div className={stylesMap['detailItem']}>
            <span className={stylesMap['detailLabel']}>Width</span>
            <span className={stylesMap['detailValue']}>
              {pkg?.width || 'N/A'}{dimUnit ? ` ${dimUnit}` : ''}
            </span>
          </div>
          <div className={stylesMap['detailItem']}>
            <span className={stylesMap['detailLabel']}>Height</span>
            <span className={stylesMap['detailValue']}>
              {pkg?.height || 'N/A'}{dimUnit ? ` ${dimUnit}` : ''}
            </span>
          </div>
        </>
      ) : null}
      <div className={stylesMap['detailItem']}>
        <span className={stylesMap['detailLabel']}>{weightLabel}</span>
        <span className={stylesMap['detailValue']}>
          {pkg?.weight || 'N/A'}{wtUnit ? ` ${wtUnit}` : ''}
        </span>
      </div>
      <div className={stylesMap['detailItem']}>
        <span className={stylesMap['detailLabel']}>{countLabel}</span>
        <span className={stylesMap['detailValue']}>{count || 'N/A'}</span>
      </div>
    </>
  );
}
