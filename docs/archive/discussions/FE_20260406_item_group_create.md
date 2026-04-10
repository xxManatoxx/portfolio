---
status: resolved
---

# レビューコメント

## 画面動作確認

### 気になった点

- ステータス（予定、済み）ですが、これは種別の下にあったほうがいいのでは？
- PC のみかもしれないですが、Installment Allocationの回数入力を行って下にスクロールしようとすると、数値が減る　→　逆に上にスクロールすると増える


### 修正点

- Installment Allocationを選択して'均等割対象外'のチェックを入れてそのValueを編集しても均等割対象の再計算が行われない
- '均等割対象外'にチェックを入れていないのにValue編集できてしまうとまずいのでチェックが無ければDisabledにしたほうが良いかもです
- Installment Allocationではない場合に'Effective Date'はマスタから持ってくるものであるのであれば、入力は求めなくてよいのでは？（Disabledもしくはそもそも表示しなくてもよいか　→　小さくラベル表示するかは要検討）

### 懸念点

- 

## 実装観点

### 良かった点

- 全体的に読みやすくはなりました！

### 気になった点

- web/src/components/ui
  - ここはテストファイルを __tests__ フォルダを用意して配置しなくても問題ないのでしょうか
  - testsと似ているかもですが、 storybook のコンポーネントも同様に__tests__フォルダを用意して配置したほうが良いのでしょうか( もしくは __stories__ ? )
- FE のキャッチアップがてら確認
  - Rspec の let のような実装はできない？context がないのも気になりましたがそういうものなのでしょうか
  - hooks はテストを書かないもの？これはStorybookがテストしているということ？
  - web/src/features/items/__tests__ 配下はフォルダ分けはしないものなのでしょうか（schemas, utils, components のような）
- Installment Allocation固有フィールドは少し重めなので外出しして呼び出すでもいいのかなと思ったのですが、今時のFeatureComponentの書き方としては正しいのでしょうか
  - Installment Allocation固有フィールドと似たようなことですが、web/src/features/items/components/ItemForm.tsxの表示部分はある程度意味のあるグループごとにコンポーネントを分けるのはアンチパターンなのでしょうか

### 修正点

- 

### 懸念点

- 