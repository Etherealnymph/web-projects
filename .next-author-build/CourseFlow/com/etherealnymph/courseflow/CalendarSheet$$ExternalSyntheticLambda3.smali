.class public final synthetic Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda3;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/MainActivity;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/MainActivity;I)V
    .registers 3

    .line 0
    iput p2, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda3;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda3;->f$0:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 10

    iget p1, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda3;->$r8$classId:I

    iget-object p0, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda3;->f$0:Lcom/etherealnymph/courseflow/MainActivity;

    packed-switch p1, :pswitch_data_9c

    goto :goto_7b

    .line 247
    :pswitch_8
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->palette()Lcom/etherealnymph/courseflow/Palette;

    move-result-object p1

    .line 248
    new-instance v0, Lcom/etherealnymph/courseflow/Sheet;

    const-string v1, "\u8282\u5047\u65e5 JSON \u683c\u5f0f"

    const-string v2, "\u4fdd\u5b58\u4e3a .json \u540e\u5728\u8282\u5047\u65e5\u8bbe\u7f6e\u4e2d\u5bfc\u5165"

    invoke-direct {v0, p0, p1, v1, v2}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    .line 249
    new-instance v1, Landroid/widget/TextView;

    invoke-direct {v1, p0}, Landroid/widget/TextView;-><init>(Landroid/content/Context;)V

    const-string v2, "{\n  \"holidays\": [\n    { \"date\": \"2026-10-01\", \"name\": \"\u56fd\u5e86\u8282\", \"type\": \"holiday\" },\n    { \"date\": \"2026-10-10\", \"name\": \"\u8c03\u4f11\u4e0a\u73ed\", \"type\": \"workday\" }\n  ]\n}"

    .line 250
    invoke-virtual {v1, v2}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    const/high16 v2, 0x41300000    # 11.0f

    .line 256
    invoke-virtual {v1, v2}, Landroid/widget/TextView;->setTextSize(F)V

    .line 257
    sget-object v2, Landroid/graphics/Typeface;->MONOSPACE:Landroid/graphics/Typeface;

    invoke-virtual {v1, v2}, Landroid/widget/TextView;->setTypeface(Landroid/graphics/Typeface;)V

    .line 258
    iget v2, p1, Lcom/etherealnymph/courseflow/Palette;->sub:I

    invoke-virtual {v1, v2}, Landroid/widget/TextView;->setTextColor(I)V

    .line 259
    iget v3, p1, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    const/high16 v4, 0x41400000    # 12.0f

    invoke-static {p0, v3, v4}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v3

    invoke-virtual {v1, v3}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 260
    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    invoke-virtual {v1, v3, v5, v6, v7}, Landroid/widget/TextView;->setPadding(IIII)V

    const/4 v3, 0x1

    .line 261
    invoke-virtual {v1, v3}, Landroid/widget/TextView;->setTextIsSelectable(Z)V

    .line 262
    invoke-virtual {v0, v1}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v1, "type=holiday \u8868\u793a\u4f11\u606f\u65e5\uff1btype=workday \u8868\u793a\u8c03\u4f11\u4e0a\u73ed\u65e5\u3002\u672a\u5217\u51fa\u7684\u65e5\u671f\u6309\u5468\u4e00\u81f3\u5468\u4e94\u4e3a\u5de5\u4f5c\u65e5\u3001\u5468\u516d\u5468\u65e5\u4e3a\u4f11\u606f\u65e5\u3002"

    const/4 v5, 0x0

    .line 263
    invoke-static {p0, v1, v4, v2, v5}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v1

    const/high16 v2, 0x41200000    # 10.0f

    .line 265
    invoke-static {p0, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    invoke-virtual {v1, v5, v2, v5, v5}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 266
    invoke-virtual {v0, v1}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v1, "\u77e5\u9053\u4e86"

    .line 267
    invoke-static {p0, v1, p1}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object p0

    .line 268
    new-instance p1, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda0;

    invoke-direct {p1, v0, v3}, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/Sheet;I)V

    invoke-virtual {p0, p1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 269
    invoke-virtual {v0, p0}, Lcom/etherealnymph/courseflow/Sheet;->addFooter(Landroid/widget/TextView;)V

    .line 270
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void

    :goto_7b
    const-string p1, "clipboard"

    .line 482
    invoke-virtual {p0, p1}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object p1

    check-cast p1, Landroid/content/ClipboardManager;

    if-eqz p1, :cond_96

    .line 483
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object v0

    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Store;->timetableJson()Ljava/lang/String;

    move-result-object v0

    const-string v1, "courseflow.timetable"

    invoke-static {v1, v0}, Landroid/content/ClipData;->newPlainText(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Landroid/content/ClipData;

    move-result-object v0

    invoke-virtual {p1, v0}, Landroid/content/ClipboardManager;->setPrimaryClip(Landroid/content/ClipData;)V

    :cond_96
    const-string p1, "\u5df2\u590d\u5236\u5230\u526a\u8d34\u677f"

    .line 484
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    return-void

    :pswitch_data_9c
    .packed-switch 0x0
        :pswitch_8
    .end packed-switch
.end method
