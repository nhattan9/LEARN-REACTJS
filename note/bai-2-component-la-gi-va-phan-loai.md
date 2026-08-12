# Bài 2: Component là gì? Phân loại Component trong ReactJS

## 1. Component là gì?

**Component** là một khối giao diện (UI) độc lập, có thể tái sử dụng, đóng gói cả **logic** và **giao diện** của một phần màn hình.

Về bản chất, component trong React chỉ là **một hàm JavaScript nhận vào `props` và trả về JSX** (mô tả những gì sẽ hiển thị trên màn hình):

```jsx
function Greeting(props) {
  return <h1>Xin chào, {props.name}!</h1>;
}

// Sử dụng
<Greeting name="An" />
```

Một ứng dụng React là một cây các component lồng nhau, ví dụ:

```
App
 ├─ Header
 ├─ Sidebar
 │   └─ Menu
 └─ Content
     ├─ PostList
     │   └─ PostItem
     └─ Footer
```

**Quy tắc quan trọng:** Tên component luôn phải viết hoa chữ cái đầu (`Greeting`, `PostItem`...) để React phân biệt được với thẻ HTML thường (`div`, `span`...).

---

## 2. Phân loại Component

### 2.1. Theo cách khai báo: Function Component vs Class Component

**a. Function Component** (khuyến khích dùng — cách viết hiện đại)

```jsx
function Counter() {
  const [count, setCount] = React.useState(0);
  return <button onClick={() => setCount(count + 1)}>Đếm: {count}</button>;
}
```

- Là một hàm JavaScript thuần.
- Dùng **React Hooks** (`useState`, `useEffect`, `useContext`,...) để quản lý state và vòng đời.
- Ngắn gọn, dễ đọc, dễ test, là cách tiếp cận được React khuyến nghị từ React 16.8 (2019) trở đi.

**b. Class Component** (cách viết cũ, vẫn được hỗ trợ)

```jsx
class Counter extends React.Component {
  constructor(props) {
    super(props);
    this.state = { count: 0 };
  }

  render() {
    return (
      <button onClick={() => this.setState({ count: this.state.count + 1 })}>
        Đếm: {this.state.count}
      </button>
    );
  }
}
```

- Là một class kế thừa từ `React.Component`, bắt buộc phải có phương thức `render()`.
- Quản lý state qua `this.state` / `this.setState()`.
- Dùng các lifecycle method (`componentDidMount`, `componentDidUpdate`, `componentWillUnmount`,...) thay cho Hooks.
- Hiện nay ít dùng cho code mới, nhưng vẫn gặp trong các dự án/thư viện cũ.

> Lưu ý: React không có khái niệm "Stateless Functional Component" nữa theo đúng nghĩa cũ, vì từ khi có Hooks, function component **vẫn có thể giữ state** (`useState`) — trước đây (React < 16.8) function component chỉ nhận props và không có state nên mới gọi là "stateless".

### 2.2. Theo vai trò: Presentational (UI) Component vs Container (Logic) Component

Đây là cách phân chia theo **quy ước tổ chức code**, không phải API của React:

- **Presentational Component (UI component):** chỉ lo hiển thị giao diện dựa trên `props` nhận vào, hầu như không chứa logic nghiệp vụ hay gọi API.
  ```jsx
  function UserCard({ name, avatar }) {
    return (
      <div className="card">
        <img src={avatar} alt={name} />
        <p>{name}</p>
      </div>
    );
  }
  ```
- **Container Component (logic component):** chịu trách nhiệm xử lý logic, gọi API, quản lý state, rồi truyền dữ liệu xuống cho các presentational component thông qua `props`.
  ```jsx
  function UserContainer() {
    const [user, setUser] = React.useState(null);

    React.useEffect(() => {
      fetch('/api/user').then(res => res.json()).then(setUser);
    }, []);

    if (!user) return <p>Đang tải...</p>;
    return <UserCard name={user.name} avatar={user.avatar} />;
  }
  ```

#### Best practice: UI component nên viết nhiều, Logic nên gom lại một chỗ

Nguyên tắc: **Presentational Component nên tách càng nhiều, càng nhỏ càng tốt** để dễ tái sử dụng; còn **logic (gọi API, xử lý state) nên tập trung một nơi**, tránh rải rác nhiều container gây lặp code. Cách làm hiện đại là gom logic vào **custom hook** thay vì tạo nhiều container lồng nhau.

Ví dụ cụ thể: trang hiển thị **danh sách sản phẩm**.

**❌ Cách làm sai — nhiều container, logic bị lặp lại:**

```jsx
// Mỗi component tự gọi API riêng => cùng 1 API bị gọi nhiều lần, logic bị copy-paste
function ProductImageContainer({ id }) {
  const [product, setProduct] = useState(null);
  useEffect(() => { fetch(`/api/products/${id}`).then(r => r.json()).then(setProduct); }, [id]);
  return product ? <img src={product.image} /> : null;
}

function ProductPriceContainer({ id }) {
  const [product, setProduct] = useState(null);
  useEffect(() => { fetch(`/api/products/${id}`).then(r => r.json()).then(setProduct); }, [id]); // lặp lại y hệt trên!
  return product ? <span>{product.price}đ</span> : null;
}
```

**✅ Cách làm đúng — 1 custom hook giữ logic, nhiều component nhỏ chỉ lo hiển thị:**

```jsx
// hooks/useProducts.js → nơi DUY NHẤT chứa logic (gọi API, loading, error)
function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => setProducts(data))
      .catch(err => setError(err))
      .finally(() => setLoading(false));
  }, []);

  return { products, loading, error };
}
```

```jsx
// Các Presentational Component nhỏ — chỉ nhận props, không biết gì về API
function ProductImage({ src, alt }) {
  return <img className="product-img" src={src} alt={alt} />;
}

function ProductPrice({ price }) {
  return <span className="price">{price.toLocaleString()}đ</span>;
}

function ProductCard({ product }) {
  return (
    <div className="card">
      <ProductImage src={product.image} alt={product.name} />
      <h3>{product.name}</h3>
      <ProductPrice price={product.price} />
      <button>Thêm vào giỏ</button>
    </div>
  );
}

function LoadingSpinner() { return <p>Đang tải...</p>; }
function ErrorMessage({ message }) { return <p className="error">{message}</p>; }
```

```jsx
// pages/ProductListPage.jsx — nơi duy nhất dùng hook để lấy dữ liệu rồi ráp UI lại
function ProductListPage() {
  const { products, loading, error } = useProducts();

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message="Không tải được sản phẩm" />;

  return (
    <div className="product-list">
      {products.map(p => <ProductCard key={p.id} product={p} />)}
    </div>
  );
}
```

So sánh:

| | Số lượng | Vai trò |
|---|---|---|
| `useProducts` (logic) | 1 nơi duy nhất | Gọi API, quản lý loading/error — không lặp lại |
| `ProductImage`, `ProductPrice`, `ProductCard`, `LoadingSpinner`, `ErrorMessage` (UI) | Nhiều, càng nhỏ càng tốt | Chỉ nhận props để vẽ giao diện, tái sử dụng được ở trang khác (VD: `ProductPrice` dùng lại ở trang Giỏ hàng, `ProductCard` dùng lại ở trang Yêu thích) |

### 2.3. Theo cách quản lý dữ liệu: Controlled vs Uncontrolled Component

Thường áp dụng cho các component liên quan đến form:

- **Controlled Component:** giá trị của input được điều khiển hoàn toàn bởi React state (qua `value` + `onChange`).
  ```jsx
  function NameInput() {
    const [name, setName] = React.useState('');
    return <input value={name} onChange={(e) => setName(e.target.value)} />;
  }
  ```
- **Uncontrolled Component:** giá trị input được DOM tự quản lý, muốn lấy giá trị phải dùng `ref`.
  ```jsx
  function NameInput() {
    const inputRef = React.useRef(null);
    const handleSubmit = () => alert(inputRef.current.value);
    return <input ref={inputRef} />;
  }
  ```

### 2.4. Theo phạm vi dùng lại: Reusable Component vs Page/Layout Component

- **Reusable/Shared Component:** các component dùng chung nhiều nơi (Button, Modal, Input...), thường đặt trong thư mục `components/`.
- **Page Component:** đại diện cho một trang/route cụ thể (HomePage, LoginPage...), thường đặt trong thư mục `pages/`.
- **Layout Component:** định nghĩa khung bố cục chung (Header, Footer, Sidebar) được nhiều page tái sử dụng.

### 2.5. Ví dụ thực tế: tách Presentational vs Container cho màn hình "Create Account"
![alt text](image.png)
Với 1 form đăng ký gồm: tiêu đề, ô nhập Email, ô nhập Password, dòng "Terms of Service/Privacy Policy", nút "Create Account", link "Already have an account? Sign in":

```
CreateAccountContainer   (Container — giữ state, xử lý logic)
 └─ AuthCard             (UI — khung trắng bo góc, dùng lại cho cả trang Sign in)
     ├─ FormField        (UI — label + input, dùng lại 2 lần: Email, Password)
     ├─ TermsNotice      (UI — text + 2 link Terms/Privacy)
     ├─ PrimaryButton    (UI — nút xanh, dùng lại nhiều nơi)
     └─ AuthSwitchLink   (UI — "Already have an account? Sign in")
```

**Presentational components** — chỉ nhận props, không có state phức tạp/API:

```jsx
function FormField({ label, type = 'text', value, onChange, error }) {
  return (
    <div className="form-field">
      <label>{label}</label>
      <input type={type} value={value} onChange={onChange} />
      {error && <p className="error-text">{error}</p>}
    </div>
  );
}

function PrimaryButton({ children, onClick, disabled }) {
  return (
    <button className="btn-primary" onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

function TermsNotice() {
  return (
    <p className="terms">
      By clicking Create Account, I agree to the{' '}
      <a href="/terms">Terms of Service</a> and <a href="/privacy">Privacy Policy</a>.
    </p>
  );
}

function AuthSwitchLink({ text, linkText, href }) {
  return (
    <p className="switch-link">
      {text} <a href={href}>{linkText}</a>
    </p>
  );
}

function AuthCard({ title, children }) {
  return (
    <div className="auth-card">
      <h1>{title}</h1>
      {children}
    </div>
  );
}
```

**Container** — nơi duy nhất chứa state, validate, gọi API:

```jsx
function CreateAccountContainer() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email || !password) {
      setErrors({ email: !email && 'Bắt buộc nhập email' });
      return;
    }
    setLoading(true);
    await fetch('/api/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setLoading(false);
  };

  return (
    <AuthCard title="Create Account">
      <FormField
        label="Your Email Address"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
      />
      <FormField
        label="Create a password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <TermsNotice />
      <PrimaryButton onClick={handleSubmit} disabled={loading}>
        {loading ? 'Đang xử lý...' : 'Create Account'}
      </PrimaryButton>
      <AuthSwitchLink text="Already have an account?" linkText="Sign in" href="/login" />
    </AuthCard>
  );
}
```

Vì sao chia như vậy hợp lý:
- `FormField`, `PrimaryButton`, `AuthCard`, `AuthSwitchLink` là UI rất chung → dùng lại được ở trang Sign in, Forgot password... nên tách ra làm component riêng.
- Chỉ **1 container** giữ toàn bộ state (`email`, `password`, `errors`, `loading`) và logic gọi API → không lặp code, dễ sửa khi đổi API/thêm validate.
- Có thể tối ưu thêm bằng cách tách phần state + logic trong container ra `useCreateAccountForm()` (custom hook) để container cũng gọn lại thành thuần JSX.

#### Mỗi Presentational Component có cần tách ra 1 file riêng không?

Không bắt buộc tách file cho **mọi** component nhỏ. Quy tắc chọn:

| Trường hợp | Nên làm |
|---|---|
| Component **dùng lại ở nhiều nơi** khác (nhiều trang, nhiều feature) | **Tách file riêng**, đặt trong `components/` dùng chung toàn app |
| Component **chỉ phục vụ riêng cho 1 màn hình cụ thể**, không dùng lại chỗ khác | Có thể gộp chung file với component cha, hoặc để trong thư mục riêng của feature đó |
| File 1 component quá dài (nhiều logic, style, nhiều JSX) | Tách riêng dù chỉ dùng 1 chỗ, để dễ đọc/maintain |

Áp dụng vào ví dụ trên:
- `FormField`, `PrimaryButton`, `AuthCard`, `AuthSwitchLink` → dùng lại được ở nhiều trang khác → **nên tách file riêng**.
- `TermsNotice` → chỉ dùng đúng 1 chỗ ở trang Create Account → có thể để chung file với `CreateAccountContainer`, hoặc tách riêng nếu muốn container gọn hơn.

Cấu trúc thư mục gợi ý:

```
src/
 ├─ components/              # UI component dùng chung toàn app
 │   ├─ FormField.jsx
 │   ├─ PrimaryButton.jsx
 │   ├─ AuthCard.jsx
 │   └─ AuthSwitchLink.jsx
 │
 └─ pages/
     └─ CreateAccount/
         ├─ CreateAccountContainer.jsx   # container, chứa cả TermsNotice riêng của trang này
         └─ TermsNotice.jsx              # (tuỳ chọn) tách riêng nếu muốn
```

Mỗi file component thường:
- Đặt tên file **trùng tên component** (`PrimaryButton.jsx` chứa `PrimaryButton`).
- Có thể thêm `index.js` (barrel file) trong `components/` để import gọn: `import { FormField, PrimaryButton } from '@/components'`.

> Tóm lại: component càng **dùng lại nhiều nơi** thì càng nên tách file riêng và cho vào thư mục `components/` chung; component chỉ phục vụ 1 màn hình cụ thể thì linh hoạt hơn, có thể gộp chung file với container cho gọn.

### 2.6. Ví dụ thực tế: tách Presentational vs Container cho màn hình "Job Board" (tìm việc)![alt text](image-1.png)

Với 1 trang gồm: ô tìm kiếm, danh sách job (logo, tên, badge loại job, công ty, địa điểm, rate, salary, mô tả), và sidebar filter (Reset, Location, Job type checkboxes, Category dropdown, Filter by Salary/Rate):

```
JobBoardContainer                      (Container — giữ toàn bộ filter state + danh sách job)
 ├─ SearchBar                          (UI — ô tìm kiếm)
 ├─ JobList                            (UI — chỉ render danh sách, nhận mảng jobs qua props)
 │   └─ JobCard  (x N)                 (UI — 1 job, dùng lại cho mỗi item)
 │       └─ Badge                      (UI — nhãn màu PART TIME/FULL TIME/TEMPORARY)
 └─ FilterSidebar                      (UI — khung filter bên phải)
     ├─ ResetButton                    (UI)
     ├─ FilterSection title="Location"
     │   └─ TextInput
     ├─ FilterSection title="Job type"
     │   └─ CheckboxGroup
     │       └─ CheckboxItem (x5)
     ├─ FilterSection title="Category"
     │   └─ SelectDropdown
     ├─ CheckboxItem "Filter by Salary"
     └─ CheckboxItem "Filter by Rate"
```

**Presentational components:**

```jsx
function Badge({ label, color }) {
  return <span className="badge" style={{ backgroundColor: color }}>{label}</span>;
}

function JobCard({ job }) {
  return (
    <div className="job-card">
      <img src={job.logo} alt={job.company} />
      <div>
        <h3>{job.title} <Badge label={job.type} color={job.typeColor} /></h3>
        <p className="meta">
          {job.company} · {job.location} · {job.rate} · {job.salary}
        </p>
        <p className="desc">{job.description}</p>
      </div>
    </div>
  );
}

function JobList({ jobs }) {
  return jobs.map(job => <JobCard key={job.id} job={job} />);
}

function SearchBar({ value, onChange }) {
  return (
    <input
      className="search-bar"
      placeholder="job title, keywords or company name"
      value={value}
      onChange={onChange}
    />
  );
}

function CheckboxItem({ label, checked, onChange }) {
  return (
    <label className="checkbox-item">
      <input type="checkbox" checked={checked} onChange={onChange} /> {label}
    </label>
  );
}

function FilterSection({ title, children }) {
  return (
    <div className="filter-section">
      <h4>{title}</h4>
      {children}
    </div>
  );
}
```

**Container** — nơi duy nhất giữ state filter và logic:

```jsx
function JobBoardContainer() {
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [jobTypes, setJobTypes] = useState(['Freelance', 'Full Time', 'Internship', 'Part Time', 'Temporary']);
  const [category, setCategory] = useState('');
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    fetch(`/api/jobs?keyword=${keyword}&location=${location}&types=${jobTypes}&category=${category}`)
      .then(res => res.json())
      .then(setJobs);
  }, [keyword, location, jobTypes, category]);

  const toggleJobType = (type) => {
    setJobTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const handleReset = () => {
    setKeyword(''); setLocation(''); setCategory('');
    setJobTypes(['Freelance', 'Full Time', 'Internship', 'Part Time', 'Temporary']);
  };

  return (
    <div className="job-board">
      <SearchBar value={keyword} onChange={(e) => setKeyword(e.target.value)} />
      <JobList jobs={jobs} />

      <aside className="filter-sidebar">
        <button onClick={handleReset}>RESET</button>

        <FilterSection title="Location">
          <input value={location} onChange={(e) => setLocation(e.target.value)} />
        </FilterSection>

        <FilterSection title="Job type">
          {['Freelance', 'Full Time', 'Internship', 'Part Time', 'Temporary'].map(type => (
            <CheckboxItem
              key={type}
              label={type}
              checked={jobTypes.includes(type)}
              onChange={() => toggleJobType(type)}
            />
          ))}
        </FilterSection>

        <FilterSection title="Category">
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Any category</option>
          </select>
        </FilterSection>
      </aside>
    </div>
  );
}
```

Vì sao chia như vậy hợp lý:
- `JobCard`, `Badge`, `SearchBar`, `CheckboxItem`, `FilterSection` là UI **rất chung**, dùng lại được ở trang khác (VD: `JobCard` dùng lại ở trang "Saved jobs", `CheckboxItem`/`FilterSection` dùng lại cho bất kỳ bộ filter nào khác trong app).
- Chỉ **1 container** (`JobBoardContainer`) giữ toàn bộ filter state (`keyword`, `location`, `jobTypes`, `category`) và logic gọi API/reset → tránh mỗi component con tự fetch/filter riêng gây trùng lặp và khó đồng bộ.
- Có thể tối ưu thêm bằng cách tách state + logic filter trong container ra custom hook `useJobFilters()` để container gọn lại thành thuần JSX.

---

## 3. Tổng kết

| Tiêu chí phân loại       | Các loại                                   |
|---------------------------|---------------------------------------------|
| Cách khai báo             | Function Component / Class Component        |
| Vai trò                   | Presentational (UI) / Container (Logic)      |
| Quản lý dữ liệu form      | Controlled / Uncontrolled                    |
| Phạm vi tái sử dụng       | Reusable / Page / Layout                     |

> Trong dự án thực tế hiện nay, xu hướng chung là dùng **Function Component + Hooks** cho hầu hết mọi trường hợp, kết hợp custom hook để tách logic thay vì tách container/presentational một cách cứng nhắc như trước.
