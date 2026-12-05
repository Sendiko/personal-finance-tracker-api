import { describe, expect, it } from "bun:test";
import { CreateCategoryUseCase } from "../../src/application/use-cases/category/CreateCategoryUseCase";
import { DeleteCategoryUseCase } from "../../src/application/use-cases/category/DeleteCategoryUseCase";
import { GetCategoryUseCase } from "../../src/application/use-cases/category/GetCategoryUseCase";
import { ListCategoriesUseCase } from "../../src/application/use-cases/category/ListCategoriesUseCase";
import { UpdateCategoryUseCase } from "../../src/application/use-cases/category/UpdateCategoryUseCase";
import { NotFoundError } from "../../src/domain/errors/NotFoundError";
import { ValidationError } from "../../src/domain/errors/ValidationError";
import { InMemoryCategoryRepository } from "../fakes/InMemoryCategoryRepository";
import { InMemoryStore } from "../fakes/InMemoryStore";

describe("Category Use Cases", () => {
  it("performs CRUD by category id and validates icons & ownership", async () => {
    const store = new InMemoryStore();
    const categoryRepo = new InMemoryCategoryRepository(store);

    const createCat = new CreateCategoryUseCase(categoryRepo);
    const listCats = new ListCategoriesUseCase(categoryRepo);
    const getCat = new GetCategoryUseCase(categoryRepo);
    const updateCat = new UpdateCategoryUseCase(categoryRepo);
    const deleteCat = new DeleteCategoryUseCase(categoryRepo);

    const cat1 = await createCat.execute({
      userId: "user-1",
      name: "Food",
      description: "Meals and drinks",
      budget: 500,
      icon: "restaurant",
    });
    const cat2 = await createCat.execute({
      userId: "user-1",
      name: "Transport",
      icon: "directions_car",
    });

    expect((await listCats.execute("user-1"))).toHaveLength(2);

    const fetched = await getCat.execute({ id: cat2.id, userId: "user-1" });
    expect(fetched.id).toBe(cat2.id);
    expect(fetched.name).toBe("Transport");

    await expect(
      getCat.execute({ id: cat1.id, userId: "user-2" })
    ).rejects.toThrow(NotFoundError);

    await expect(
      updateCat.execute({ id: cat1.id, userId: "user-1", icon: "not_valid" })
    ).rejects.toThrow(ValidationError);

    const updated = await updateCat.execute({
      id: cat1.id,
      userId: "user-1",
      description: "Updated meals",
      budget: 750,
    });
    expect(updated.description).toBe("Updated meals");
    expect(updated.budget).toBe(750);

    await deleteCat.execute({ id: cat1.id, userId: "user-1" });
    expect(await listCats.execute("user-1")).toHaveLength(1);
  });
});
