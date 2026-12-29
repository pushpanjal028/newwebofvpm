import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildPaginatedResponse } from "@/helpers/pagination";
import { createFacetPipeline, parsePaginationParams } from "@/helpers/query";

describe("query & pagination helpers", () => {
  it("parses valid positive page and pageSize values with upper cap", () => {
    assert.deepEqual(parsePaginationParams("2", "25"), {
      page: 2,
      pageSize: 25,
      skips: 25,
    });
    assert.deepEqual(parsePaginationParams("-1", "999", 10, 50), {
      page: 1,
      pageSize: 50,
      skips: 0,
    });
    assert.deepEqual(parsePaginationParams(undefined, undefined, 10), {
      page: 1,
      pageSize: 10,
      skips: 0,
    });
  });

  it("builds $facet, $addFields, and $project stages", () => {
    const stages = createFacetPipeline(2, 25, 25);
    assert.equal(stages.length, 3);
    assert.deepEqual(stages[0], {
      $facet: {
        items: [{ $skip: 25 }, { $limit: 25 }],
        totalCount: [{ $count: "count" }],
      },
    });
  });

  it("builds standardized PaginatedResponseData metadata", () => {
    const result = buildPaginatedResponse(["a", "b"], 95, 2, 25);
    assert.deepEqual(result, {
      data: ["a", "b"],
      pagination: {
        currentPage: 2,
        pageSize: 25,
        totalCount: 95,
        totalPages: 4,
        hasNextPage: true,
        hasPreviousPage: true,
        nextPage: 3,
        previousPage: 1,
      },
    });
  });
});
