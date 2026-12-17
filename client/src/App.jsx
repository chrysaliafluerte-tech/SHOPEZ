import React, { useEffect, useState } from "react";
import { Routes, Route, Link, useNavigate } from "react-router-dom";
import { Container, Navbar, Nav, Form, Button, Card, Row, Col, Badge, Table } from "react-bootstrap";
import API from "./api";

function ShopPage({ user, searchQuery, addToCart }) {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState("All");
  const [gender, setGender] = useState("All");
  const [sort, setSort] = useState("popular");

  useEffect(() => {
    API.get("/products", { params: { category, gender, search: searchQuery, sort } })
      .then((res) => setProducts(res.data))
      .catch(console.error);
  }, [category, gender, searchQuery, sort]);

  const categories = ["All", "Fashion", "Electronics", "Mobiles", "Groceries", "Sports Equipments"];

  return (
    <Container className="py-4">
      <div className="p-4 rounded bg-primary text-white mb-4">
        <h2>ShopEZ — SUPER SALE</h2>
        <p className="mb-0">Discover trending products, filter by category or price, and add items to your cart.</p>
      </div>

      <Row>
        <Col md={3} className="mb-3">
          <Card className="p-3 shadow-sm">
            <h5>Filters</h5>
            <Form.Group className="mb-3">
              <Form.Label>Category</Form.Label>
              <Form.Select value={category} onChange={(e) => setCategory(e.target.value)}>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Gender</Form.Label>
              <Form.Select value={gender} onChange={(e) => setGender(e.target.value)}>
                <option value="All">All</option>
                <option value="Men">Men</option>
                <option value="Women">Women</option>
                <option value="Unisex">Unisex</option>
              </Form.Select>
            </Form.Group>
            <Form.Group>
              <Form.Label>Sort By</Form.Label>
              <Form.Select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="popular">Popular</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="discount">Discount</option>
              </Form.Select>
            </Form.Group>
          </Card>
        </Col>

        <Col md={9}>
          <Row className="g-3">
            {products.map((p) => {
              const discountedPrice = Math.round(p.price * (1 - (p.discount || 0) / 100));
              return (
                <Col md={4} key={p._id}>
                  <Card className="h-100 shadow-sm">
                    {p.mainImg && (
                      <Card.Img
                        variant="top"
                        src={p.mainImg}
                        alt={p.title}
                        style={{ height: "180px", objectFit: "cover" }}
                      />
                    )}
                    <Card.Body className="d-flex flex-column justify-content-between">
                      <div>
                        <Card.Title>{p.title}</Card.Title>
                        <Card.Text className="text-muted small">{p.description}</Card.Text>
                        <div className="mb-2">
                          <strong>{discountedPrice}</strong>{" "}
                          {p.discount > 0 && (
                            <>
                              <del className="text-muted small">{p.price}</del>{" "}
                              <Badge bg="success">{p.discount}% off</Badge>
                            </>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => addToCart(p, discountedPrice)}
                      >
                        Add to Cart
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>
              );
            })}
            {products.length === 0 && (
              <Col>
                <Card className="p-4 text-center text-muted">
                  No products found yet. Switch to Admin to add products or adjust filters.
                </Card>
              </Col>
            )}
          </Row>
        </Col>
      </Row>
    </Container>
  );
}

function AuthPage({ setUser }) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [usertype, setUsertype] = useState("customer");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = isRegister ? "/auth/register" : "/auth/login";
      const payload = isRegister
        ? { username, email, password, usertype }
        : { email, password };
      const { data } = await API.post(url, payload);
      localStorage.setItem("shopez_token", data.token);
      localStorage.setItem("shopez_user", JSON.stringify(data.user));
      setUser(data.user);
      navigate(data.user.usertype === "admin" ? "/admin" : "/");
    } catch (err) {
      alert(err.response?.data?.message || "Authentication error");
    }
  };

  return (
    <Container className="py-4" style={{ maxWidth: "440px" }}>
      <Card className="p-4 shadow-sm">
        <h3 className="mb-3">{isRegister ? "Register on ShopEZ" : "Login to ShopEZ"}</h3>
        <Form onSubmit={handleSubmit}>
          {isRegister && (
            <Form.Group className="mb-3">
              <Form.Label>Username</Form.Label>
              <Form.Control value={username} onChange={(e) => setUsername(e.target.value)} required />
            </Form.Group>
          )}
          <Form.Group className="mb-3">
            <Form.Label>Email</Form.Label>
            <Form.Control type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Password</Form.Label>
            <Form.Control type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Form.Group>
          {isRegister && (
            <Form.Group className="mb-3">
              <Form.Label>User Type</Form.Label>
              <Form.Select value={usertype} onChange={(e) => setUsertype(e.target.value)}>
                <option value="customer">Customer</option>
                <option value="admin">Admin</option>
              </Form.Select>
            </Form.Group>
          )}
          <Button type="submit" variant="primary" className="w-100">
            {isRegister ? "Register" : "Login"}
          </Button>
        </Form>
        <Button variant="link" className="mt-2" onClick={() => setIsRegister(!isRegister)}>
          {isRegister ? "Already have an account? Login" : "New to ShopEZ? Register"}
        </Button>
      </Card>
    </Container>
  );
}

function CartPage({ cart, refreshCart }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [pincode, setPincode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const navigate = useNavigate();

  const totalAmount = cart.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity || 1),
    0
  );

  const removeItem = async (id) => {
    await API.delete(`/cart/${id}`);
    refreshCart();
  };

  const checkout = async (e) => {
    e.preventDefault();
    try {
      await API.post("/orders", {
        name,
        email,
        mobile,
        address,
        pincode,
        paymentMethod,
        items: cart
      });
      alert("Order placed successfully!");
      refreshCart();
      navigate("/profile");
    } catch (err) {
      alert(err.response?.data?.message || "Checkout failed");
    }
  };

  return (
    <Container className="py-4">
      <h3>Your Cart</h3>
      <Row>
        <Col md={7}>
          {cart.map((item) => (
            <Card className="p-3 mb-2 d-flex flex-row justify-content-between align-items-center" key={item._id}>
              <div>
                <strong>{item.title}</strong> ({item.size || "M"}) — Qty: {item.quantity || 1}
                <div className="text-muted">Price: {item.price}</div>
              </div>
              <Button variant="outline-danger" size="sm" onClick={() => removeItem(item._id)}>
                Remove
              </Button>
            </Card>
          ))}
          {cart.length === 0 && <p className="text-muted">Your cart is empty.</p>}
        </Col>
        <Col md={5}>
          <Card className="p-3 shadow-sm">
            <h5>Checkout Details (Total: {totalAmount})</h5>
            <Form onSubmit={checkout}>
              <Form.Control className="mb-2" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
              <Form.Control className="mb-2" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <Form.Control className="mb-2" placeholder="Mobile" value={mobile} onChange={(e) => setMobile(e.target.value)} required />
              <Form.Control className="mb-2" placeholder="Address" value={address} onChange={(e) => setAddress(e.target.value)} required />
              <Form.Control className="mb-2" placeholder="Pincode" value={pincode} onChange={(e) => setPincode(e.target.value)} required />
              <Form.Select className="mb-3" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                <option value="cod">Cash on Delivery</option>
                <option value="card">Card</option>
                <option value="netbanking">Net Banking</option>
              </Form.Select>
              <Button type="submit" variant="success" className="w-100" disabled={cart.length === 0}>
                Place Order
              </Button>
            </Form>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

function ProfilePage({ user }) {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    API.get("/orders/my").then((res) => setOrders(res.data)).catch(console.error);
  }, []);

  return (
    <Container className="py-4">
      <h3>User Profile</h3>
      {user && (
        <Card className="p-3 mb-4">
          <p className="mb-1"><strong>Username:</strong> {user.username}</p>
          <p className="mb-0"><strong>Email:</strong> {user.email}</p>
        </Card>
      )}
      <h4>My Orders</h4>
      <Table striped bordered hover>
        <thead>
          <tr>
            <th>Item</th>
            <th>Qty</th>
            <th>Price</th>
            <th>Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o._id}>
              <td>{o.title}</td>
              <td>{o.quantity}</td>
              <td>{o.price}</td>
              <td>{o.orderDate}</td>
              <td>{o.orderStatus}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Container>
  );
}

function AdminPage() {
  const [summary, setSummary] = useState({ totalUsers: 0, totalProducts: 0, totalOrders: 0 });
  const [orders, setOrders] = useState([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Electronics");
  const [price, setPrice] = useState("");
  const [discount, setDiscount] = useState("0");
  const [gender, setGender] = useState("Unisex");
  const [description, setDescription] = useState("");
  const [mainImg, setMainImg] = useState("");

  const loadAdminData = async () => {
    try {
      const [sRes, oRes] = await Promise.all([API.get("/admin/summary"), API.get("/orders")]);
      setSummary(sRes.data);
      setOrders(oRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const addProduct = async (e) => {
    e.preventDefault();
    try {
      await API.post("/products", {
        title,
        category,
        price: Number(price),
        discount: Number(discount),
        gender,
        description,
        mainImg
      });
      setTitle("");
      setPrice("");
      setDiscount("0");
      setDescription("");
      setMainImg("");
      alert("Product added!");
      loadAdminData();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to add product");
    }
  };

  const changeStatus = async (orderId, orderStatus) => {
    await API.patch(`/orders/${orderId}/status`, { orderStatus });
    loadAdminData();
  };

  return (
    <Container className="py-4">
      <h3>ShopEZ Admin Dashboard</h3>
      <Row className="g-3 mb-4">
        <Col md={4}><Card className="p-3"><h6>Total Users</h6><h3>{summary.totalUsers}</h3></Card></Col>
        <Col md={4}><Card className="p-3"><h6>All Products</h6><h3>{summary.totalProducts}</h3></Card></Col>
        <Col md={4}><Card className="p-3"><h6>All Orders</h6><h3>{summary.totalOrders}</h3></Card></Col>
      </Row>

      <Card className="p-3 mb-4 shadow-sm">
        <h5>Add New Product</h5>
        <Form onSubmit={addProduct} className="row g-2">
          <div className="col-md-4"><Form.Control placeholder="Product Title" value={title} onChange={(e) => setTitle(e.target.value)} required /></div>
          <div className="col-md-3"><Form.Control placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} required /></div>
          <div className="col-md-2"><Form.Control type="number" placeholder="Price" value={price} onChange={(e) => setPrice(e.target.value)} required /></div>
          <div className="col-md-1"><Form.Control type="number" placeholder="Disc %" value={discount} onChange={(e) => setDiscount(e.target.value)} /></div>
          <div className="col-md-2">
            <Form.Select value={gender} onChange={(e) => setGender(e.target.value)}>
              <option value="Unisex">Unisex</option>
              <option value="Men">Men</option>
              <option value="Women">Women</option>
            </Form.Select>
          </div>
          <div className="col-md-6"><Form.Control placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} /></div>
          <div className="col-md-4"><Form.Control placeholder="Image URL" value={mainImg} onChange={(e) => setMainImg(e.target.value)} /></div>
          <div className="col-md-2"><Button type="submit" variant="primary" className="w-100">Add Product</Button></div>
        </Form>
      </Card>

      <h5>Manage Orders</h5>
      <Table striped bordered hover>
        <thead>
          <tr>
            <th>Product</th>
            <th>Customer</th>
            <th>Price</th>
            <th>Status</th>
            <th>Update</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o._id}>
              <td>{o.title}</td>
              <td>{o.name} ({o.email})</td>
              <td>{o.price}</td>
              <td>{o.orderStatus}</td>
              <td>
                <Form.Select
                  size="sm"
                  value={o.orderStatus}
                  onChange={(e) => changeStatus(o._id, e.target.value)}
                >
                  <option value="order placed">order placed</option>
                  <option value="In-transit">In-transit</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </Form.Select>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Container>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("shopez_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState([]);
  const navigate = useNavigate();

  const refreshCart = async () => {
    if (!localStorage.getItem("shopez_token")) {
      setCart([]);
      return;
    }
    try {
      const { data } = await API.get("/cart");
      setCart(data);
    } catch {
      setCart([]);
    }
  };

  useEffect(() => {
    refreshCart();
  }, [user]);

  const addToCart = async (product, unitPrice) => {
    if (!localStorage.getItem("shopez_token")) {
      alert("Please login first to add items to your cart.");
      navigate("/login");
      return;
    }
    await API.post("/cart", {
      productId: product._id,
      title: product.title,
      description: product.description,
      mainImg: product.mainImg,
      size: product.sizes?.[0] || "M",
      quantity: 1,
      price: unitPrice,
      discount: product.discount || 0
    });
    refreshCart();
    alert("Added to cart!");
  };

  const logout = () => {
    localStorage.removeItem("shopez_token");
    localStorage.removeItem("shopez_user");
    setUser(null);
    setCart([]);
    navigate("/login");
  };

  return (
    <>
      <Navbar bg="dark" variant="dark" expand="lg">
        <Container>
          <Navbar.Brand as={Link} to="/">ShopEZ</Navbar.Brand>
          <Form className="d-flex mx-auto" style={{ width: "320px" }} onSubmit={(e) => e.preventDefault()}>
            <Form.Control
              type="search"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </Form>
          <Nav className="ms-auto align-items-center gap-2">
            <Nav.Link as={Link} to="/">Shop</Nav.Link>
            <Nav.Link as={Link} to="/cart">Cart ({cart.length})</Nav.Link>
            {user && <Nav.Link as={Link} to="/profile">Profile</Nav.Link>}
            {user?.usertype === "admin" && <Nav.Link as={Link} to="/admin">Admin</Nav.Link>}
            {user ? (
              <Button variant="outline-light" size="sm" onClick={logout}>Logout</Button>
            ) : (
              <Button as={Link} to="/login" variant="primary" size="sm">Login</Button>
            )}
          </Nav>
        </Container>
      </Navbar>

      <Routes>
        <Route path="/" element={<ShopPage user={user} searchQuery={searchQuery} addToCart={addToCart} />} />
        <Route path="/login" element={<AuthPage setUser={setUser} />} />
        <Route path="/cart" element={<CartPage cart={cart} refreshCart={refreshCart} />} />
        <Route path="/profile" element={<ProfilePage user={user} />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </>
  );
}
