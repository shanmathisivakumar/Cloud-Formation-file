import React, { Fragment, useEffect, useState } from "react";
import IconSearch from "../../components/Icon/IconSearch";
import { DataTable, DataTableSortStatus } from "mantine-datatable";
import { CommonHelper } from "../../helper/helper";
import { CommonService } from "../../service/commonservice.page";
import sortBy from "lodash/sortBy";

const Members = () => {
  const [page, setPage] = useState(1);
  const PAGE_SIZES = [10, 20, 30, 50, 100];
  const [pageSize, setPageSize] = useState(PAGE_SIZES[0]);
  const [allRecords, setAllRecords] = useState<any[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [sortStatus, setSortStatus] = useState<DataTableSortStatus>({
    columnAccessor: "first_name",
    direction: "asc",
  });

  // 🔹 Fetch users
  const fetchUserList = async () => {
    CommonHelper.Showspinner();
    console.log("Fetching users...");
    try {
      const res = await CommonService.GetAll("/v1/User/List");
      console.log("User list response:", res);
      if (res && Array.isArray(res)) setAllRecords(res);
      else setAllRecords([]);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      console.log("Hiding spinner");
      CommonHelper.Hidespinner();
    }
  };

  useEffect(() => {
    fetchUserList();
  }, [pageSize]);

  // 🔹 Filter + sort logic
  useEffect(() => {
    const filtered = allRecords.filter(
      (item: any) =>
        item?.first_name?.toLowerCase()?.includes(search?.toLowerCase()) ||
        item?.email?.toLowerCase()?.includes(search?.toLowerCase())
    );

    const sorted = sortBy(filtered, sortStatus.columnAccessor);
    const finalRecords =
      sortStatus.direction === "desc" ? sorted.reverse() : sorted;

    const from = (page - 1) * pageSize;
    const to = from + pageSize;
    setFilteredRecords(finalRecords.slice(from, to));
  }, [allRecords, page, pageSize, search, sortStatus]);

  return (
    <div className="panel mt-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <h2 className="text-xl">Members List</h2>

        <div className="relative w-full sm:w-auto">
          <input
            type="text"
            placeholder="Search User"
            className="peer form-input py-2 ltr:pr-11 rtl:pl-11 w-full"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button
            type="button"
            className="absolute top-1/2 -translate-y-1/2 peer-focus:text-primary ltr:right-[11px] rtl:left-[11px]"
          >
            <IconSearch className="mx-auto" />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="datatables pagination-padding">
        <DataTable
          noRecordsText="No results match your search query"
          highlightOnHover
          className="table-hover whitespace-nowrap"
          records={filteredRecords}
          columns={[
            { accessor: "first_name", title: "Name" },
            { accessor: "email", title: "Email" },
            {
              accessor: "user_role",
              title: "Role",
              render: (row) => row.user_role?.name || "—",
            },
            {
              accessor: "status",
              title: "Status",
              render: (row) =>
                row.status ? (
                  <span className="text-green-500 font-semibold">Active</span>
                ) : (
                  <span className="text-red-500 font-semibold">Inactive</span>
                ),
            },
          ]}
          totalRecords={allRecords.length}
          recordsPerPage={pageSize}
          page={page}
          onPageChange={setPage}
          recordsPerPageOptions={PAGE_SIZES}
          onRecordsPerPageChange={setPageSize}
          sortStatus={sortStatus}
          onSortStatusChange={setSortStatus}
        />
      </div>
    </div>
  );
};

export default Members;
