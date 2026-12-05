import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Button,
} from "@mui/material";

import ProductRow from "./ProductRow";
import type { Product } from "../../types/api";

export default function ProductTable({
  products,
  onEdit,
  manageProducts,
  onClearFilters,
  disabled,
}: {
  products: Product[];
  onEdit: (product: Product) => void;
  manageProducts: boolean;
  onClearFilters: () => void;
  disabled: boolean;
}) {
  return (
    <Paper
      variant="outlined"
      sx={{
        minWidth: 0,
        width: "100%",
        borderRadius: "8px",
        overflow: "hidden",
        borderColor: "#E2E8F0",
      }}
    >
      <Box sx={{ p: 2.5 }}>
        <Typography variant="h6">Danh sách sản phẩm</Typography>
        <Typography variant="body2" color="text.secondary">
          {products.length} sản phẩm
        </Typography>
      </Box>

      <TableContainer
        sx={{
          maxHeight: 312,
          overflowX: "auto",
          overflowY: "auto",
          scrollSnapType: "y mandatory",
          scrollPaddingTop: "56px",
        }}
      >
        <Table
          stickyHeader
          sx={{ minWidth: 900 }}
          aria-label="Danh sách sản phẩm"
        >
          <TableHead
            sx={{
              "& th": {
                height: 56,
                py: 0,
                bgcolor: "#F8FAFC",
                fontWeight: 600,
                whiteSpace: "nowrap",
              },
            }}
          >
            <TableRow
              sx={{
                "& th": {
                  bgcolor: "#F8FAFC",
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                },
              }}
            >
              <TableCell>ID</TableCell>
              <TableCell>Sản phẩm</TableCell>
              <TableCell>SKU</TableCell>
              <TableCell>Danh mục</TableCell>
              <TableCell>Nhà cung cấp</TableCell>
              <TableCell align="right">Giá bán</TableCell>
              <TableCell align="center">Tồn kho</TableCell>
              {manageProducts && <TableCell align="right">Thao tác</TableCell>}
            </TableRow>
          </TableHead>

          <TableBody>
            {products.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={manageProducts ? 8 : 7}
                  align="center"
                  sx={{ py: 6, color: "text.secondary" }}
                >
                  <Typography>Không tìm thấy sản phẩm nào.</Typography>

                  <Button type="button" onClick={onClearFilters} sx={{ mt: 1 }}>
                    Xóa bộ lọc
                  </Button>
                </TableCell>
              </TableRow>
            ) : (
              products.map((product) => (
                <ProductRow
                  key={product.id}
                  product={product}
                  onEdit={onEdit}
                  manageProducts={manageProducts}
                  disabled={disabled}
                />
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
