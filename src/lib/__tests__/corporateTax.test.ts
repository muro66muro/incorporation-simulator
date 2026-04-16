import { describe, test, expect } from "vitest";
import { calcCorporateTax } from "../corporateTax";

describe("calcCorporateTax", () => {
  // ヘルパー: 簡易的に課税所得を直接設定できるようにする
  // revenue=課税所得+報酬+社保, expenses=0, 報酬=0, 社保=0
  function taxForIncome(taxableIncome: number) {
    return calcCorporateTax(taxableIncome, 0, 0, 0, "none", 0);
  }

  describe("法人税（超過累進）", () => {
    test("課税所得800万以下は全額15%", () => {
      const r = taxForIncome(5_000_000);
      expect(r.corporateIncomeTax).toBe(Math.floor(5_000_000 * 0.15));
    });

    test("課税所得800万ちょうどは全額15%", () => {
      const r = taxForIncome(8_000_000);
      expect(r.corporateIncomeTax).toBe(Math.floor(8_000_000 * 0.15));
    });

    test("課税所得800万超: 800万×15% + 超過分×23.2%", () => {
      const r = taxForIncome(10_000_000);
      const expected = Math.floor(8_000_000 * 0.15 + 2_000_000 * 0.232);
      expect(r.corporateIncomeTax).toBe(expected);
    });

    test("課税所得0は法人税0", () => {
      const r = taxForIncome(0);
      expect(r.corporateIncomeTax).toBe(0);
    });
  });

  describe("地方法人税", () => {
    test("法人税額 × 10.3%", () => {
      const r = taxForIncome(5_000_000);
      expect(r.localCorporateTax).toBe(
        Math.floor(r.corporateIncomeTax * 0.103)
      );
    });

    test("法人税0なら地方法人税も0", () => {
      const r = taxForIncome(0);
      expect(r.localCorporateTax).toBe(0);
    });
  });

  describe("法人住民税", () => {
    test("法人税割 = 法人税額 × 7.0%", () => {
      const r = taxForIncome(5_000_000);
      expect(r.corporateResidentTaxIncome).toBe(
        Math.floor(r.corporateIncomeTax * 0.07)
      );
    });

    test("均等割は常に7万円", () => {
      const r = taxForIncome(5_000_000);
      expect(r.corporateResidentTaxPerCapita).toBe(70_000);
    });

    test("赤字でも均等割7万円は発生する", () => {
      const r = taxForIncome(0);
      expect(r.corporateIncomeTax).toBe(0);
      expect(r.corporateResidentTaxIncome).toBe(0);
      expect(r.corporateResidentTaxPerCapita).toBe(70_000);
      expect(r.corporateResidentTax).toBe(70_000);
    });

    test("合計 = 法人税割 + 均等割", () => {
      const r = taxForIncome(5_000_000);
      expect(r.corporateResidentTax).toBe(
        r.corporateResidentTaxIncome + r.corporateResidentTaxPerCapita
      );
    });
  });

  describe("法人事業税（超過累進）", () => {
    test("400万以下は全額3.5%", () => {
      const r = taxForIncome(3_000_000);
      expect(r.corporateBusinessTax).toBe(Math.floor(3_000_000 * 0.035));
    });

    test("400万超800万以下: 400万×3.5% + 超過分×5.3%", () => {
      const r = taxForIncome(6_000_000);
      const expected = Math.floor(
        4_000_000 * 0.035 + 2_000_000 * 0.053
      );
      expect(r.corporateBusinessTax).toBe(expected);
    });

    test("800万超: 400万×3.5% + 400万×5.3% + 超過分×7.0%", () => {
      const r = taxForIncome(10_000_000);
      const expected = Math.floor(
        4_000_000 * 0.035 + 4_000_000 * 0.053 + 2_000_000 * 0.07
      );
      expect(r.corporateBusinessTax).toBe(expected);
    });

    test("課税所得0は事業税0", () => {
      const r = taxForIncome(0);
      expect(r.corporateBusinessTax).toBe(0);
    });
  });

  describe("特別法人事業税", () => {
    test("基準法人所得割額（標準税率ベース）× 37%", () => {
      const r = taxForIncome(5_000_000);
      // 標準税率ベースの事業税がそのまま基準額
      expect(r.standardBusinessTaxBase).toBe(r.corporateBusinessTax);
      expect(r.specialCorporateBusinessTax).toBe(
        Math.floor(r.standardBusinessTaxBase * 0.37)
      );
    });

    test("課税所得0なら特別法人事業税も0", () => {
      const r = taxForIncome(0);
      expect(r.specialCorporateBusinessTax).toBe(0);
    });
  });

  describe("課税所得の計算", () => {
    test("売上-経費-役員報酬-社保法人負担-維持費", () => {
      const r = calcCorporateTax(
        10_000_000, // 売上
        2_000_000,  // 経費
        5_000_000,  // 役員報酬
        800_000,    // 社保法人負担
        "none",     // 設立コスト
        0           // 維持費
      );
      expect(r.taxableIncome).toBe(
        10_000_000 - 2_000_000 - 5_000_000 - 800_000
      );
    });

    test("マイナスになる場合は0にガード", () => {
      const r = calcCorporateTax(5_000_000, 2_000_000, 5_000_000, 800_000, "none", 0);
      expect(r.taxableIncome).toBe(0);
    });

    test("維持費も控除に含まれる", () => {
      const r1 = calcCorporateTax(10_000_000, 2_000_000, 5_000_000, 0, "none", 0);
      const r2 = calcCorporateTax(10_000_000, 2_000_000, 5_000_000, 0, "none", 500_000);
      expect(r2.taxableIncome).toBe(r1.taxableIncome - 500_000);
    });
  });

  describe("設立コスト", () => {
    test("電子定款: 202,000円", () => {
      const r = calcCorporateTax(10_000_000, 0, 0, 0, "electronic", 0);
      expect(r.setupCost).toBe(202_000);
    });

    test("紙定款: 242,000円", () => {
      const r = calcCorporateTax(10_000_000, 0, 0, 0, "paper", 0);
      expect(r.setupCost).toBe(242_000);
    });

    test("専門家: 350,000円", () => {
      const r = calcCorporateTax(10_000_000, 0, 0, 0, "professional", 0);
      expect(r.setupCost).toBe(350_000);
    });

    test("含めない: 0円", () => {
      const r = calcCorporateTax(10_000_000, 0, 0, 0, "none", 0);
      expect(r.setupCost).toBe(0);
    });

    test("設立コストはtotalCorporateCostに含まれる", () => {
      const r = calcCorporateTax(10_000_000, 0, 0, 0, "electronic", 0);
      expect(r.totalCorporateCost).toBe(
        r.totalCorporateTax + r.socialInsuranceCorporateShare + r.setupCost + r.annualRunningCost
      );
    });
  });

  describe("法人税等合計", () => {
    test("全税目の合計が正しい", () => {
      const r = taxForIncome(10_000_000);
      expect(r.totalCorporateTax).toBe(
        r.corporateIncomeTax +
        r.localCorporateTax +
        r.corporateResidentTax +
        r.corporateBusinessTax +
        r.specialCorporateBusinessTax
      );
    });

    test("総コスト = 法人税等 + 社保法人負担 + 設立コスト + 維持費", () => {
      const r = calcCorporateTax(10_000_000, 2_000_000, 3_000_000, 500_000, "electronic", 100_000);
      expect(r.totalCorporateCost).toBe(
        r.totalCorporateTax + 500_000 + 202_000 + 100_000
      );
    });
  });
});
