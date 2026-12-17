# Ben Hobbs

**Data analyst in social housing** · SQL · Power BI · Python · Wiltshire, UK

[Live Damp Risk Atlas](https://bhobbs-0.github.io/damp-risk/) · [LinkedIn](https://www.linkedin.com/in/ben-hobbs-608347361/)

I've spent almost ten years in English social housing. I started on the phones in customer service, moved into complaints, and progressed into data, so I know what sits behind the numbers. Day to day I build reporting and analysis in SQL and Power BI, and I led my previous landlord's annual Statistical Data Return (SDR) to the regulator. Outside work I build open-data tools and models covering England's social housing stock.

---

## Selected Work

### [Damp Risk Atlas](https://github.com/BHobbs-0/damp-risk)

<a href="https://bhobbs-0.github.io/damp-risk/">
  <picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/figures/damp-risk-phone-dark.png">
    <source media="(max-width: 600px)" srcset="assets/figures/damp-risk-phone-light.png">
    <source media="(prefers-color-scheme: dark)" srcset="assets/figures/damp-risk-desktop-dark.png">
    <img src="assets/figures/damp-risk-desktop-light.png" width="100%" alt="Damp Risk Atlas: roughly 1 in 14 social homes (~203,000) estimated to have damp. Bar chart compares inspecting the riskiest 10% of homes (23% of cases caught) against the riskiest areas (13%) and random sampling (10%).">
  </picture>
</a>

Combines 2.86 million energy certificates with English Housing Survey damp rates across 6,856 neighbourhoods and 296 councils to test property-led vs area-led inspection targeting. Pre-1919 homes and EPC E–G homes each carry 3.9× the odds of damp, so targeting the riskiest 10% of homes catches 23% of estimated cases against 13% by neighbourhood.

**[Live dashboard](https://bhobbs-0.github.io/damp-risk/)** · **[Full write-up](https://github.com/BHobbs-0/damp-risk/blob/main/reports/write-up.md)** · **[Model notebook](https://github.com/BHobbs-0/damp-risk/blob/main/notebooks/02_model.ipynb)** · **[Repository](https://github.com/BHobbs-0/damp-risk)**

### [Where is social housing under the most pressure in England?](https://github.com/BHobbs-0/social-housing-pressure)

<a href="https://github.com/BHobbs-0/social-housing-pressure">
  <picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/figures/social-housing-pressure-phone-dark.png">
    <source media="(max-width: 600px)" srcset="assets/figures/social-housing-pressure-phone-light.png">
    <source media="(prefers-color-scheme: dark)" srcset="assets/figures/social-housing-pressure-desktop-dark.png">
    <img src="assets/figures/social-housing-pressure-desktop-light.png" width="100%" alt="Social Housing Pressure: 135,580 households and 177,530 children in temporary accommodation as of March 2026. Split bars show London holds 15% of all households but 56% of temporary accommodation.">
  </picture>
</a>

Interactive Power BI star-schema dashboard built in DAX on top of 29 official datasets cleaned and validated in Python across all 296 English councils. Temporary accommodation stands at 135,580 households (177,530 children) at the end of March 2026, with London holding 15% of England's households but 56% of temporary accommodation.

**[Repository & walkthrough](https://github.com/BHobbs-0/social-housing-pressure)** · **[Walkthrough GIF](https://github.com/BHobbs-0/social-housing-pressure/blob/main/docs/images/walkthrough.gif)** · **[Full report (PDF)](https://github.com/BHobbs-0/social-housing-pressure/blob/main/docs/SocialHousingPressure.pdf)**

### [Which social homes are at risk of missing EPC C?](https://github.com/BHobbs-0/social-housing-energy-risk)

<a href="https://github.com/BHobbs-0/social-housing-energy-risk">
  <picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/figures/social-housing-energy-risk-phone-dark.png">
    <source media="(max-width: 600px)" srcset="assets/figures/social-housing-energy-risk-phone-light.png">
    <source media="(prefers-color-scheme: dark)" srcset="assets/figures/social-housing-energy-risk-desktop-dark.png">
    <img src="assets/figures/social-housing-energy-risk-desktop-light.png" width="100%" alt="Social Housing Energy Risk: 34% of social homes sit below EPC C on latest certificates, falling to 20% (~609,000) if reassessed today, and 10% to 22% by April 2030 across 3.03m homes.">
  </picture>
</a>

Gradient boosting, partial dependence, and 2030 scenario forecasting across 3.03 million social rented homes (4.1 million EPCs, 296 councils). While 34% sit below band C on their latest certificate, around 20% (~609,000) would sit below C if reassessed today, leaving 10% to 22% (312,000 to 672,000 homes) below C by April 2030 depending on retrofit pace.

**[Full findings](https://github.com/BHobbs-0/social-housing-energy-risk/blob/main/reports/findings.md)** · **[Council forecasts (CSV)](https://github.com/BHobbs-0/social-housing-energy-risk/blob/main/reports/england/forecast_by_area.csv)** · **[Repository](https://github.com/BHobbs-0/social-housing-energy-risk)**

### [What drives tenant satisfaction in social housing?](https://github.com/BHobbs-0/tsm-sector-analysis)

<a href="https://github.com/BHobbs-0/tsm-sector-analysis">
  <picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/figures/tsm-sector-analysis-phone-dark.png">
    <source media="(max-width: 600px)" srcset="assets/figures/tsm-sector-analysis-phone-light.png">
    <source media="(prefers-color-scheme: dark)" srcset="assets/figures/tsm-sector-analysis-desktop-dark.png">
    <img src="assets/figures/tsm-sector-analysis-desktop-light.png" width="100%" alt="Drivers of Tenant Satisfaction across 353 landlords: negative Spearman correlations with satisfaction for Stage 2 complaints (-0.65), Stage 1 complaints (-0.46), and non-decent homes (-0.39), noting a +3.9 pt boost when landlord staff run interviews.">
  </picture>
</a>

Analyses two years of Regulator of Social Housing Tenant Satisfaction Measures across 353 landlords alongside SDR stock data and the English Indices of Deprivation 2025. Uses 2,048-subset dominance analysis to isolate Stage 2 escalated complaints as the strongest negative driver (Spearman *r* = −0.65; −3.9 pts), while catching a +3.9 pt survey-mode bias when landlords' own staff conduct interviews.

**[Full findings](https://github.com/BHobbs-0/tsm-sector-analysis/blob/main/reports/findings.md)** · **[Regression notebook](https://github.com/BHobbs-0/tsm-sector-analysis/blob/main/notebooks/03_regression_model.ipynb)** · **[Repository](https://github.com/BHobbs-0/tsm-sector-analysis)**

---

## Stack & Domain

![SQL](https://img.shields.io/badge/SQL-2A3442?style=flat-square) ![Power BI](https://img.shields.io/badge/Power_BI-2A3442?style=flat-square) ![DAX](https://img.shields.io/badge/DAX-2A3442?style=flat-square) ![Power Query](https://img.shields.io/badge/Power_Query-2A3442?style=flat-square) ![Excel](https://img.shields.io/badge/Excel-2A3442?style=flat-square)
<br>
![Python](https://img.shields.io/badge/Python-2A3442?style=flat-square&logo=python&logoColor=93C1F8) ![pandas](https://img.shields.io/badge/pandas-2A3442?style=flat-square&logo=pandas&logoColor=93C1F8) ![scikit-learn](https://img.shields.io/badge/scikit--learn-2A3442?style=flat-square&logo=scikitlearn&logoColor=93C1F8) ![statsmodels](https://img.shields.io/badge/statsmodels-2A3442?style=flat-square) ![SciPy](https://img.shields.io/badge/SciPy-2A3442?style=flat-square&logo=scipy&logoColor=93C1F8) ![Matplotlib](https://img.shields.io/badge/Matplotlib-2A3442?style=flat-square) ![Jupyter](https://img.shields.io/badge/Jupyter-2A3442?style=flat-square&logo=jupyter&logoColor=93C1F8) ![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2A3442?style=flat-square&logo=githubactions&logoColor=93C1F8)

- **Housing & Regulatory:** RSH Statistical Data Return (SDR) · Tenant Satisfaction Measures (TSMs) · EPC & English Housing Survey data
- **Credentials:** IBM Data Science Professional Certificate
