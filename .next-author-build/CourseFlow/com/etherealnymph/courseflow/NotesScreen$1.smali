.class final Lcom/etherealnymph/courseflow/NotesScreen$1;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/text/TextWatcher;


# instance fields
.field public final synthetic $r8$classId:I

.field final synthetic this$0:Ljava/lang/Object;


# direct methods
.method public synthetic constructor <init>(ILjava/lang/Object;)V
    .registers 3

    .line 0
    iput p1, p0, Lcom/etherealnymph/courseflow/NotesScreen$1;->$r8$classId:I

    iput-object p2, p0, Lcom/etherealnymph/courseflow/NotesScreen$1;->this$0:Ljava/lang/Object;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final afterTextChanged(Landroid/text/Editable;)V
    .registers 9

    iget v0, p0, Lcom/etherealnymph/courseflow/NotesScreen$1;->$r8$classId:I

    packed-switch v0, :pswitch_data_e8

    return-void

    .line 88
    :pswitch_6
    iget-object p0, p0, Lcom/etherealnymph/courseflow/NotesScreen$1;->this$0:Ljava/lang/Object;

    check-cast p0, Lcom/etherealnymph/courseflow/RichEditText;

    invoke-static {p0}, Lcom/etherealnymph/courseflow/RichEditText;->-$$Nest$fgetpendingFormats(Lcom/etherealnymph/courseflow/RichEditText;)Ljava/util/ArrayList;

    move-result-object v0

    invoke-virtual {v0}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v0

    if-nez v0, :cond_e0

    invoke-interface {p1}, Ljava/lang/CharSequence;->length()I

    move-result v0

    invoke-static {p0}, Lcom/etherealnymph/courseflow/RichEditText;->-$$Nest$fgetbeforeLength(Lcom/etherealnymph/courseflow/RichEditText;)I

    move-result v1

    if-le v0, v1, :cond_e0

    .line 89
    invoke-interface {p1}, Ljava/lang/CharSequence;->length()I

    move-result v0

    invoke-static {p0}, Lcom/etherealnymph/courseflow/RichEditText;->-$$Nest$fgetbeforeLength(Lcom/etherealnymph/courseflow/RichEditText;)I

    move-result v1

    sub-int/2addr v0, v1

    .line 90
    invoke-virtual {p0}, Landroid/widget/TextView;->getSelectionStart()I

    move-result v1

    sub-int/2addr v1, v0

    const/4 v2, 0x0

    invoke-static {v2, v1}, Ljava/lang/Math;->max(II)I

    move-result v1

    .line 91
    invoke-static {p0}, Lcom/etherealnymph/courseflow/RichEditText;->-$$Nest$fgetpendingFormats(Lcom/etherealnymph/courseflow/RichEditText;)Ljava/util/ArrayList;

    move-result-object v2

    invoke-virtual {v2}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v2

    :cond_39
    :goto_39
    invoke-interface {v2}, Ljava/util/Iterator;->hasNext()Z

    move-result v3

    if-eqz v3, :cond_dd

    invoke-interface {v2}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v3

    .line 163
    instance-of v4, v3, Landroid/text/style/StyleSpan;

    if-eqz v4, :cond_54

    new-instance v4, Landroid/text/style/StyleSpan;

    check-cast v3, Landroid/text/style/StyleSpan;

    invoke-virtual {v3}, Landroid/text/style/StyleSpan;->getStyle()I

    move-result v3

    invoke-direct {v4, v3}, Landroid/text/style/StyleSpan;-><init>(I)V

    goto/16 :goto_ca

    .line 164
    :cond_54
    instance-of v4, v3, Landroid/text/style/UnderlineSpan;

    if-eqz v4, :cond_5f

    new-instance v4, Landroid/text/style/UnderlineSpan;

    invoke-direct {v4}, Landroid/text/style/UnderlineSpan;-><init>()V

    goto/16 :goto_ca

    .line 165
    :cond_5f
    instance-of v4, v3, Landroid/text/style/StrikethroughSpan;

    if-eqz v4, :cond_69

    new-instance v4, Landroid/text/style/StrikethroughSpan;

    invoke-direct {v4}, Landroid/text/style/StrikethroughSpan;-><init>()V

    goto :goto_ca

    .line 166
    :cond_69
    instance-of v4, v3, Landroid/text/style/BackgroundColorSpan;

    if-eqz v4, :cond_79

    .line 167
    new-instance v4, Landroid/text/style/BackgroundColorSpan;

    check-cast v3, Landroid/text/style/BackgroundColorSpan;

    invoke-virtual {v3}, Landroid/text/style/BackgroundColorSpan;->getBackgroundColor()I

    move-result v3

    invoke-direct {v4, v3}, Landroid/text/style/BackgroundColorSpan;-><init>(I)V

    goto :goto_ca

    .line 169
    :cond_79
    instance-of v4, v3, Landroid/text/style/ForegroundColorSpan;

    if-eqz v4, :cond_89

    .line 170
    new-instance v4, Landroid/text/style/ForegroundColorSpan;

    check-cast v3, Landroid/text/style/ForegroundColorSpan;

    invoke-virtual {v3}, Landroid/text/style/ForegroundColorSpan;->getForegroundColor()I

    move-result v3

    invoke-direct {v4, v3}, Landroid/text/style/ForegroundColorSpan;-><init>(I)V

    goto :goto_ca

    .line 172
    :cond_89
    instance-of v4, v3, Landroid/text/style/RelativeSizeSpan;

    if-eqz v4, :cond_99

    .line 173
    new-instance v4, Landroid/text/style/RelativeSizeSpan;

    check-cast v3, Landroid/text/style/RelativeSizeSpan;

    invoke-virtual {v3}, Landroid/text/style/RelativeSizeSpan;->getSizeChange()F

    move-result v3

    invoke-direct {v4, v3}, Landroid/text/style/RelativeSizeSpan;-><init>(F)V

    goto :goto_ca

    .line 175
    :cond_99
    instance-of v4, v3, Lcom/etherealnymph/courseflow/RichEditText$HeadingSpan;

    if-eqz v4, :cond_ab

    .line 176
    check-cast v3, Lcom/etherealnymph/courseflow/RichEditText$HeadingSpan;

    .line 177
    new-instance v4, Lcom/etherealnymph/courseflow/RichEditText$HeadingSpan;

    iget v5, v3, Lcom/etherealnymph/courseflow/RichEditText$HeadingSpan;->level:I

    iget v6, v3, Lcom/etherealnymph/courseflow/RichEditText$HeadingSpan;->sizeSp:F

    iget v3, v3, Lcom/etherealnymph/courseflow/RichEditText$HeadingSpan;->color:I

    invoke-direct {v4, v6, v5, v3}, Lcom/etherealnymph/courseflow/RichEditText$HeadingSpan;-><init>(FII)V

    goto :goto_ca

    .line 179
    :cond_ab
    instance-of v4, v3, Lcom/etherealnymph/courseflow/RichEditText$QuoteSpan;

    if-eqz v4, :cond_b9

    new-instance v4, Lcom/etherealnymph/courseflow/RichEditText$QuoteSpan;

    check-cast v3, Lcom/etherealnymph/courseflow/RichEditText$QuoteSpan;

    iget v3, v3, Lcom/etherealnymph/courseflow/RichEditText$QuoteSpan;->color:I

    invoke-direct {v4, v3}, Lcom/etherealnymph/courseflow/RichEditText$QuoteSpan;-><init>(I)V

    goto :goto_ca

    .line 180
    :cond_b9
    instance-of v4, v3, Landroid/text/style/AlignmentSpan;

    if-eqz v4, :cond_c9

    .line 181
    new-instance v4, Landroid/text/style/AlignmentSpan$Standard;

    check-cast v3, Landroid/text/style/AlignmentSpan;

    invoke-interface {v3}, Landroid/text/style/AlignmentSpan;->getAlignment()Landroid/text/Layout$Alignment;

    move-result-object v3

    invoke-direct {v4, v3}, Landroid/text/style/AlignmentSpan$Standard;-><init>(Landroid/text/Layout$Alignment;)V

    goto :goto_ca

    :cond_c9
    const/4 v4, 0x0

    :goto_ca
    if-eqz v4, :cond_39

    .line 94
    invoke-interface {p1}, Ljava/lang/CharSequence;->length()I

    move-result v3

    add-int v5, v1, v0

    invoke-static {v3, v5}, Ljava/lang/Math;->min(II)I

    move-result v3

    const/16 v5, 0x21

    invoke-interface {p1, v4, v1, v3, v5}, Landroid/text/Spannable;->setSpan(Ljava/lang/Object;III)V

    goto/16 :goto_39

    .line 98
    :cond_dd
    invoke-static {p0}, Lcom/etherealnymph/courseflow/RichEditText;->-$$Nest$mnotifyFormats(Lcom/etherealnymph/courseflow/RichEditText;)V

    .line 100
    :cond_e0
    invoke-interface {p1}, Ljava/lang/CharSequence;->length()I

    move-result p1

    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/RichEditText;->-$$Nest$fputbeforeLength(Lcom/etherealnymph/courseflow/RichEditText;I)V

    return-void

    :pswitch_data_e8
    .packed-switch 0x1
        :pswitch_6
    .end packed-switch
.end method

.method public final beforeTextChanged(Ljava/lang/CharSequence;III)V
    .registers 5

    iget p2, p0, Lcom/etherealnymph/courseflow/NotesScreen$1;->$r8$classId:I

    packed-switch p2, :pswitch_data_12

    return-void

    .line 79
    :pswitch_6
    iget-object p0, p0, Lcom/etherealnymph/courseflow/NotesScreen$1;->this$0:Ljava/lang/Object;

    check-cast p0, Lcom/etherealnymph/courseflow/RichEditText;

    invoke-interface {p1}, Ljava/lang/CharSequence;->length()I

    move-result p1

    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/RichEditText;->-$$Nest$fputbeforeLength(Lcom/etherealnymph/courseflow/RichEditText;I)V

    return-void

    :pswitch_data_12
    .packed-switch 0x1
        :pswitch_6
    .end packed-switch
.end method

.method public final onTextChanged(Ljava/lang/CharSequence;III)V
    .registers 5

    iget p2, p0, Lcom/etherealnymph/courseflow/NotesScreen$1;->$r8$classId:I

    iget-object p0, p0, Lcom/etherealnymph/courseflow/NotesScreen$1;->this$0:Ljava/lang/Object;

    packed-switch p2, :pswitch_data_24

    goto :goto_16

    :pswitch_8
    return-void

    .line 161
    :pswitch_9
    check-cast p0, Lcom/etherealnymph/courseflow/NotesScreen;

    invoke-interface {p1}, Ljava/lang/CharSequence;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/NotesScreen;->-$$Nest$fputquery(Lcom/etherealnymph/courseflow/NotesScreen;Ljava/lang/String;)V

    .line 162
    invoke-static {p0}, Lcom/etherealnymph/courseflow/NotesScreen;->-$$Nest$mrenderListOnly(Lcom/etherealnymph/courseflow/NotesScreen;)V

    return-void

    .line 181
    :goto_16
    check-cast p0, Lcom/etherealnymph/courseflow/TodosScreen;

    invoke-interface {p1}, Ljava/lang/CharSequence;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/TodosScreen;->-$$Nest$fputquery(Lcom/etherealnymph/courseflow/TodosScreen;Ljava/lang/String;)V

    .line 182
    invoke-static {p0}, Lcom/etherealnymph/courseflow/TodosScreen;->-$$Nest$mrenderList(Lcom/etherealnymph/courseflow/TodosScreen;)V

    return-void

    nop

    :pswitch_data_24
    .packed-switch 0x0
        :pswitch_9
        :pswitch_8
    .end packed-switch
.end method
