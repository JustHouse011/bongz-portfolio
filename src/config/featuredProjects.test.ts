import {describe,it,expect} from 'vitest';
import {featuredProjects,projectSectionId} from './featuredProjects';
import {heroSlides} from './heroSlides';
describe('featured project foundation',()=>{
  it('adds four separate projects while preserving the single hero slide',()=>{
    expect(featuredProjects).toHaveLength(4);expect(heroSlides).toHaveLength(1);
    expect(featuredProjects[0].headingLines).toEqual(['eNL MUTUAL','BANK.']);
    expect(featuredProjects[0].backgroundImage).toBe('/images/hero/eNL Mutual Bank.png');
    expect(projectSectionId(featuredProjects[0].id)).toBe('project-enl-mutual-bank');
    expect(featuredProjects[2].headingLines).toEqual(['Qalo & eNL CRM.']);
    expect(featuredProjects[2].backgroundImage).toBe('/images/hero/crm.png');
    expect(featuredProjects[3].headingLines).toEqual(['Apricity HR.']);
    expect(featuredProjects[3].backgroundImage).toBe('/images/hero/Apricity.png');
  });
  it('opens only the published case studies',()=>{
    expect(featuredProjects[0].caseStudyPath).toBe('/work/enl-mutual-bank');
    expect(featuredProjects[0].caseStudyAvailable).toBe(true);
    expect(featuredProjects[1].caseStudyAvailable).toBe(true);
    expect(featuredProjects[2].caseStudyPath).toBe('/work/qalo-enl-crm');
    expect(featuredProjects[2].caseStudyAvailable).toBe(false);
    expect(featuredProjects[3].caseStudyPath).toBe('/work/apricity-hr');
    expect(featuredProjects[3].caseStudyAvailable).toBe(false);
  });

});

