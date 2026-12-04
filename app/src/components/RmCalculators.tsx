import { useRef, useState } from 'react';

import {
  Calculator,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

import RmCalculator from './RmCalculator';

import {
  defaultPersonalRecords,
} from '../constants/personalRecords';

import './RmCalculators.css';

interface RmCalculatorsProps {
  bodyWeightKg: number;
}

export default function RmCalculators({
  bodyWeightKg,
}: RmCalculatorsProps) {

  const [activeIndex, setActiveIndex] =
    useState(0);

  const carouselRef =
    useRef<HTMLDivElement>(null);

  const calculatorCount =
    defaultPersonalRecords.length;

  function goToCalculator(index: number) {

    if (
      index < 0 ||
      index >= calculatorCount
    ) {
      return;
    }

    const carousel = carouselRef.current;

    const slide = carousel?.children.item(index);

    if (
      !carousel ||
      !(slide instanceof HTMLElement)
    ) {
      return;
    }

    carousel.scrollTo({
      left: slide.offsetLeft,
      behavior: 'smooth',
    });
  }

  function handleScroll() {

    const carousel = carouselRef.current;

    if (!carousel) {
      return;
    }

    const slides = Array.from(
      carousel.children
    );

    let nearestIndex = 0;

    let nearestDistance = Infinity;

    slides.forEach((slide, index) => {

      if (!(slide instanceof HTMLElement)) {
        return;
      }

      const distance = Math.abs(
        slide.offsetLeft - carousel.scrollLeft
      );

      if (distance < nearestDistance) {

        nearestDistance = distance;

        nearestIndex = index;
      }
    });

    setActiveIndex(nearestIndex);
  }

  return (
    <section className="home-card rm-calculators-section">

      <div className="section-header">

        <h2>Calculadoras de RM</h2>

        <Calculator size={24} />

      </div>

      <div className="rm-carousel-navigation">

        <button
          type="button"
          className="rm-navigation-button"
          aria-label="Calculadora anterior"
          disabled={activeIndex === 0}

          onClick={() =>
            goToCalculator(activeIndex - 1)
          }
        >
          <ChevronLeft size={22} />
        </button>

        <span>
          {activeIndex + 1} de {calculatorCount}
        </span>

        <button
          type="button"
          className="rm-navigation-button"
          aria-label="Calculadora siguiente"
          disabled={
            activeIndex === calculatorCount - 1
          }

          onClick={() =>
            goToCalculator(activeIndex + 1)
          }
        >
          <ChevronRight size={22} />
        </button>

      </div>

      <div
        ref={carouselRef}
        className="rm-calculator-carousel"
        onScroll={handleScroll}
      >

        {defaultPersonalRecords.map(exercise => (

          <div
            key={exercise.key}
            className="rm-calculator-slide"
          >

            <RmCalculator
              exerciseKey={exercise.key}
              exerciseName={exercise.name}
              weighted={exercise.weighted}
              profileWeightKg={bodyWeightKg}
            />

          </div>

        ))}

      </div>

      <div className="rm-carousel-indicators">

        {defaultPersonalRecords.map(
          (exercise, index) => (

            <button
              key={exercise.key}
              type="button"

              className={
                `rm-carousel-dot ${
                  index === activeIndex
                    ? 'rm-dot-active'
                    : ''
                }`
              }

              aria-label={
                `Mostrar calculadora de ${exercise.name}`
              }

              aria-current={
                index === activeIndex
                  ? 'true'
                  : undefined
              }

              onClick={() =>
                goToCalculator(index)
              }
            />

          )
        )}

      </div>

      <p className="rm-carousel-help">
        Desliza para cambiar de ejercicio.
      </p>

    </section>
  );
}