import {describe,it,expect} from 'vitest';
import {heroSlides} from './heroSlides';
import {navigation} from './navigation';
describe('Phase 1 content constraints',()=>{it('contains exactly one real photograph',()=>{expect(heroSlides).toHaveLength(1);expect(heroSlides[0].media.src).toBe('/images/hero/Bongz-hero-4000.webp')});it('exposes only implemented navigation',()=>{expect(navigation.filter(item=>item.available).map(item=>item.href)).toEqual(['/','/about','/expertise'])})});

